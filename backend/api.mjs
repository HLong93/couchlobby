import {rooms,getPlan} from "./rooms.mjs"
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
export async function handleApi(req,env){
 const url=new URL(req.url),path=url.pathname
 // The unified bridge handles connected sessions before this router.
 if(path==='/api/auth/config')return reply({sign_in_ready:false,unified_broker:true})
 if(path==='/api/auth/me')return reply({signedIn:false})
 if(path==='/api/auth/logout'&&req.method==='POST')return reply({ok:true})
 if(path.startsWith('/api/auth/google/'))return reply({error:'api_key_missing'},503)
 if(path==='/api/pay/status')return reply({ready:false,keysBound:false,mode:'setup',products:[],project:env.SHIPSITE_PROJECT_ID})
 if(path==='/api/pay/plan')return getPlan(req,env.DB)
 if(path.startsWith('/api/rooms'))return rooms(req,env)
 if(['/api/pay/checkout','/api/pay/return','/api/pay/portal'].includes(path))return req.headers.get('accept')?.includes('text/html')?Response.redirect(new URL('/pricing/',url),303):reply({error:'billing_not_ready'},503)
 if(path==='/api/pay/webhook')return reply({error:'billing_not_ready'},503)
 if(!['/api/_site/contact','/api/_site/events'].includes(path))return reply({error:'not_found'},404)
 if(req.method!=='POST')return reply({error:'method'},405)
 if(req.headers.get('origin')&&req.headers.get('origin')!==url.origin)return reply({error:'origin'},403)
 if(+req.headers.get('content-length')>20000)return reply({error:'size'},413)
 const data=await req.json().catch(()=>null)
 if(!data)return reply({error:'invalid'},400)
 const now=new Date().toISOString(),id=crypto.randomUUID().replaceAll('-','').slice(0,16)
 if(path.endsWith('contact')){
 const email=String(data.email??'').trim(),message=String(data.message??'').trim()
 if(!/^\S+@\S+\.\S+$/.test(email)||email.length>254||!message||message.length>8000)return reply({error:'invalid'},400)
 await env.DB.prepare('INSERT INTO shipsite_contact_messages(id,path,payload,created_at) VALUES(?,?,?,?)').bind('msg_'+id,'/contact/',JSON.stringify({email,message}),now).run()
 return reply({ok:true,id:'msg_'+id})
 }
 if(!['page_view','task_start','task_complete','task_error','cta_click','price_view','paywall_shown','download','export','stylesheet_error','stylesheet_recovered','login_start','tool_start','tool_result'].includes(data.name))return reply({error:'invalid_event'},400)
 const props={}
 for(const key of ['probe','retry','site_version_id','operation','capability','reason','error','product','tier','plan','moment','offer','where','variant','experiment','duration_ms','format']){
 const v=data.props?.[key];if(v!=null&&/^[\w.:/-]{1,128}$/.test(String(v)))props[key]=v
 }
 if(data.probe||req.headers.get('x-shipsite-probe')==='1'||req.headers.has('x-shipsite-qa-visit'))props.probe=1
 await env.DB.prepare('INSERT INTO shipsite_events(id,name,path,props,occurred_at,sid) VALUES(?,?,?,?,?,?)').bind('evt_'+id,data.name,/^\/[a-z/-]{0,100}$/.test(data.path)?data.path:'/',JSON.stringify(props),now,'').run()
 return reply({ok:true})
}
