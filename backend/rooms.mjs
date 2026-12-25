const json=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private,no-store'}})
const fail=(error,status)=>json({error},status)
async function hash(text){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(text))),x=>x.toString(16).padStart(2,'0')).join('')}
const iso=t=>new Date(t).toISOString()
export async function account(req,db){
 const token=req.headers.get('cookie')?.match(/(?:^|;\s*)shipsite_session=([\w-]{16,128})(?:;|$)/)?.[1]
 if(!token)return null
 const session=await db.prepare('SELECT id,user_sub,expires_at FROM shipsite_sessions WHERE token_hash=?').bind(await hash(token)).first()
 if(!session||!(new Date(session.expires_at).getTime()>Date.now()))return null
 const plan=await db.prepare("SELECT tier,current_period_end FROM shipsite_plans WHERE client_ref=? AND status='active' AND tier IN ('host','host-year') ORDER BY current_period_end DESC LIMIT 1").bind(session.id).first()
 const end=Number(plan?.current_period_end)
 return {owner:session.user_sub,plan:end>Date.now()?plan:null}
}
const nowMonth=()=>{const d=new Date();return [0,1].map(i=>Date.UTC(d.getUTCFullYear(),d.getUTCMonth()+i,1))}
async function usage(db,owner){return (await db.prepare('SELECT count(*) AS n FROM rooms WHERE owner=? AND created>=?').bind(owner,nowMonth()[0]).first()).n}
export async function getPlan(req,db){
 const user=await account(req,db),paid=user?.plan,used=paid?await usage(db,user.owner):0,max=paid?20:0
 return json({plan:paid?.tier||'free',limits:{rooms_per_month:max,usage_per_month:max,concurrent_rooms:paid?1:0,minutes_per_room:paid?120:0},used,remaining:Math.max(0,max-used),reset_at:paid?iso(nowMonth()[1]):null,paid_until:paid?iso(paid.current_period_end):null,renews:false})
}
async function allowed(db,key,seconds,max){
 const slot=Math.floor(Date.now()/(seconds*1000))
 const bucket=await hash(key+':'+slot)
 const [,result]=await db.batch([db.prepare('DELETE FROM join_limits WHERE expires<=?').bind(Date.now()),db.prepare('INSERT INTO join_limits VALUES (?,1,?) ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits').bind(bucket,(slot+1)*seconds*1000)])
 return result.results[0].hits<=max
}
export async function rooms(req,env){
 const url=new URL(req.url),p=url.pathname,db=env.DB,now=Date.now()
 const origin=req.headers.get('origin')
 if(origin!==url.origin&&!(p.endsWith('/export')&&!origin))return fail('invalid_origin',403)
 let row,action,extra={}
 if(p==='/api/rooms'||p==='/api/rooms/join'){
  if(req.method!=='POST')return fail('method',405)
  if(+req.headers.get('content-length')>4096)return fail('size',413)
  const data=await req.json().catch(()=>null)
  if(p.endsWith('/join')){
   const code=String(data?.code||'').toUpperCase()
   if(!/^[A-Z]{4}$/.test(code))return fail('invalid_code',400)
   if(!await allowed(db,'ip:'+req.headers.get('cf-connecting-ip'),300,10)||!await allowed(db,'code:'+code,60,60))return fail('rate_limited',429)
   row=await db.prepare('SELECT * FROM rooms WHERE code=?').bind(code).first();action='join'
  }else{
   const user=await account(req,db)
   if(!user)return fail('sign_in_required',401)
   if(!user.plan)return fail('host_required',403)
   const {game,seats,prompt=''}=data||{},key=req.headers.get('idempotency-key')
   if(game!=='word-mole')return fail('invalid_game',400)
   if(!Number.isInteger(seats)||seats<4||seats>8)return fail('invalid_seats',400)
   if(!key||key.length>128||typeof prompt!=='string'||prompt.length>300)return fail('invalid_request',400)
   const digest=await hash(JSON.stringify([game,seats,prompt])),owner=user.owner
   const [start,reset]=nowMonth()
   const code=Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>String.fromCharCode(65+n%26)).join('')
   await db.batch([db.prepare('UPDATE rooms SET code=NULL WHERE expires<=? AND code IS NOT NULL').bind(now),db.prepare(`INSERT OR IGNORE INTO rooms SELECT ?,?,?,?,?,?,?,?,? WHERE NOT EXISTS(SELECT 1 FROM rooms WHERE owner=? AND expires>?) AND (SELECT count(*) FROM rooms WHERE owner=? AND created>=?)<20`).bind(crypto.randomUUID(),owner,key,digest,code,now,now+7200000,game,seats,owner,now,owner,start)])
   row=await db.prepare('SELECT * FROM rooms WHERE owner=? AND request_id=?').bind(owner,key).first()
   const remaining=20-await usage(db,owner)
   if(!row)return fail(remaining?'active_room':'room_quota_exhausted',409)
   if(row.digest!==digest)return fail('idempotency_conflict',409)
   action='create';extra={remaining,reset_at:iso(reset),prompt}
  }
 }else{
  const match=p.match(/^\/api\/rooms\/([\w-]+)\/(socket|export)$/)
  if(!match||req.method!=='GET')return fail('room_unavailable',404)
  action=match[2];row=await db.prepare('SELECT * FROM rooms WHERE id=?').bind(match[1]).first()
 }
 if(!row)return fail('room_unavailable',404)
 if(row.expires<=now)return fail('room_expired',410)
 const stub=env.ROOMS.get(env.ROOMS.idFromName(row.id))
 const headers=new Headers(req.headers)
 headers.set('x-room',encodeURIComponent(JSON.stringify({id:row.id,game:row.game,seats:row.seats,expires:row.expires,code:row.code,...extra})))
 return stub.fetch(url.origin+'/'+action+url.search,{headers})
}
