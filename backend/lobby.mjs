const fail=(error,status)=>Response.json({error},{status})
export class Lobby {
 constructor(ctx){this.ctx=ctx;ctx.blockConcurrencyWhile(async()=>{this.s=await ctx.storage.get('state')})}
 save(){return this.ctx.storage.put('state',this.s)}
 async fetch(req){
 const url=new URL(req.url),a=url.pathname.slice(1),r=JSON.parse(decodeURIComponent(req.headers.get('x-room'))),cookie='room_'+r.id
 const token=req.headers.get('cookie')?.split('; ').find(c=>c.startsWith(cookie+'='))?.slice(cookie.length+1)
 if(!this.s){
 if(a!=='create')return fail('room_unavailable',404)
 this.s={game:r.game,expires:r.expires,keys:[crypto.randomUUID()],phase:'lobby',revision:0,round:0,history:[],prompt:r.prompt,capacity:r.seats}
 this.ctx.storage.setAlarm(r.expires)
 }
 const s=this.s
 let seat=s.keys.indexOf(token)+1
 if(a==='create'||a==='join'){
 if(a==='create')seat=1
 if(!seat){if(s.phase!=='lobby')return fail('round_started',409);if(s.keys.length>=s.capacity)return fail('room_full',409);seat=s.keys.push(crypto.randomUUID());s.revision++}
 await this.save();this.broadcast()
 return Response.json({id:r.id,game:r.game,seat,expires_at:new Date(r.expires).toISOString(),...a==='create'?{code:r.code,remaining:r.remaining,reset_at:r.reset_at}:{}},{headers:{'Set-Cookie':`${cookie}=${s.keys[seat-1]}; Path=/api/rooms; Secure; HttpOnly; SameSite=Strict; Max-Age=7200`,'Cache-Control':'no-store'}})
 }
 if(!seat)return fail('seat_required',403)
 if(a==='export'){
 const result=s.history[Number(url.searchParams.get('round'))-1]
 return result?Response.json(result,{headers:{'Content-Disposition':'attachment; filename=round.json','Cache-Control':'private,no-store','X-Robots-Tag':'noindex'}}):fail('round_unavailable',404)
 }
 if(req.headers.get('upgrade')?.toLowerCase()!=='websocket')return fail('upgrade_required',426)
 const [client,ws]=Object.values(new WebSocketPair());this.ctx.acceptWebSocket(ws);ws.serializeAttachment(seat);this.snapshot(ws)
 return new Response(null,{status:101,webSocket:client})
 }
 snapshot(ws){const s=this.s,seat=ws.deserializeAttachment();ws.send(JSON.stringify({type:'snapshot',revision:s.revision,phase:s.phase,capacity:s.capacity,seat,game:s.game,round:s.round,players:s.keys.map((_,i)=>i+1),private:s.phase==='private'?{word:s.mole===seat?null:s.word,ready:!!s.ready[seat]}:null,voted:!!s.votes?.[seat],result:s.phase==='reveal'?s.history.at(-1):null,mole:s.phase==='reveal'?s.mole:null}))}
 broadcast(){for(const ws of this.ctx.getWebSockets())try{this.snapshot(ws)}catch{}}
 async webSocketMessage(ws,raw){
 const s=this.s,seat=ws.deserializeAttachment();if(!s||Date.now()>=s.expires)return ws.close(1000)
 if(typeof raw!=='string'||raw.length>512)return ws.close(1008)
 let msg;try{msg=JSON.parse(raw)}catch{return}
 if(!msg||msg.round!==s.round)return this.snapshot(ws)
 const n=s.capacity,players=s.keys.map((_,i)=>i+1)
 if(seat===1&&msg.type==='start'&&['lobby','reveal'].includes(s.phase)&&players.length===n){
 s.round++;s.phase='private';s.ready={};s.votes={};s.mole=1+crypto.getRandomValues(new Uint32Array(1))[0]%n;s.word=s.prompt||['Lighthouse','Sailboat','Carousel','Fountain','Volcano','Lantern','Seagull'][Math.floor(Math.random()*7)];s.prompt=''
 }else if(msg.type==='ready'&&s.phase==='private'){s.ready[seat]=true;if(players.every(i=>s.ready[i]))s.phase='clues'}
 else if(msg.type==='vote'&&seat===1&&s.phase==='clues')s.phase='vote'
 else if(msg.type==='ballot'&&s.phase==='vote'&&players.includes(msg.target)&&msg.target!==seat&&!s.votes[seat]){
 s.votes[seat]=msg.target
 if(players.every(i=>s.votes[i])){
 const tally=players.map(seat=>({seat,votes:Object.values(s.votes).filter(v=>v===seat).length})),caught=tally.every(t=>t.seat===s.mole||t.votes<tally[s.mole-1].votes),winners=players.filter(i=>(i!==s.mole)===caught)
 s.history.push({game:s.game,round:s.round,tally,winners,scores:players.map(seat=>({seat,points:Number(winners.includes(seat))}))});s.phase='reveal';s.votes={};s.word=''
 }
 }else return this.snapshot(ws)
 s.revision++;await this.save();this.broadcast()
 }
 async alarm(){for(const ws of this.ctx.getWebSockets())ws.close(1000);this.s=null;await this.ctx.storage.deleteAll()}
}
