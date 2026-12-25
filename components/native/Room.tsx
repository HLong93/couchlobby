'use client'
import {useEffect,useRef,useState} from 'react'
import type {UiStrings} from '@/lib/ui-strings'
import {PrimaryAction} from '../Layout'
type Ticket={id:string,code?:string,remaining?:number,expires_at:string}
type View={seat:number,phase:string,round:number,capacity:number,players:number[],private?:{ready:boolean,word:string|null},voted:boolean,mole:number,result?:{tally:{seat:number,votes:number}[],scores:{points:number}[]}}
export default function Room({n,t,exit}:{n:number,t:UiStrings,exit:()=>void}){
 const [ticket,setTicket]=useState<Ticket>(),[view,setView]=useState<View>(),[retry,R]=useState(0),[code,C]=useState(''),[prompt,P]=useState(''),[busy,B]=useState(false),[error,E]=useState(''),[show,S]=useState(false)
 const socket=useRef<WebSocket|null>(null),key=useRef('')
 useEffect(()=>{
 if(!ticket)return
 E('');setView(undefined);S(false)
 const ws=new WebSocket(`${location.protocol==='https:'?'wss':'ws'}://${location.host}/api/rooms/${ticket.id}/socket`);socket.current=ws
 ws.onmessage=e=>setView(JSON.parse(e.data));ws.onclose=()=>{setView(undefined);E(t.roomClosed)}
 const hide=()=>S(false);window.addEventListener('blur',hide);document.addEventListener('visibilitychange',hide)
 return ()=>{ws.onmessage=ws.onclose=null;ws.close();window.removeEventListener('blur',hide);document.removeEventListener('visibilitychange',hide)}
 },[ticket,retry,t.roomClosed])
 async function connect(host:boolean){
 B(true);E('');try{
 key.current ||= crypto.randomUUID()
 const res=await fetch(host?'/api/rooms':'/api/rooms/join',{method:'POST',headers:{'Content-Type':'application/json','Idempotency-Key':key.current},body:JSON.stringify(host?{game:'word-mole',seats:n,prompt}:{code})})
 if(!res.ok)throw Error();setTicket(await res.json());P('')
 }catch{E(host?t.roomLimit:t.roomError)}finally{B(false)}
 }
 function send(type:string,target?:number){S(false);if(socket.current?.readyState===1)socket.current.send(JSON.stringify({type,target,round:view?.round}))}
 const host=view?.seat===1
 return <div className="round"><h2>{t.gameNames.split('|')[0]}</h2>
 {!ticket?<><form onSubmit={e=>{e.preventDefault();connect(false)}}><label>{t.roomCode}<input required pattern="[A-Za-z]{4}" maxLength={4} value={code} onChange={e=>C(e.target.value.toUpperCase())}/></label><PrimaryAction type="submit" disabled={busy}>{busy?t.roomBusy:t.roomJoin}</PrimaryAction></form>
 <details><summary>{t.roomCreate}</summary><p>{t.roomLimit}</p><label>{t.roomPrompt}<input maxLength={300} value={prompt} onChange={e=>{key.current='';P(e.target.value)}}/></label><button disabled={busy||n<4||n>8||!Number.isInteger(n)} onClick={()=>connect(true)}>{t.roomCreate} ({n})</button></details></>:<>
 <strong>{t.roomCode}: {ticket.code||code}</strong><p>{t.roomExpiry} {new Date(ticket.expires_at).toLocaleTimeString()}</p>{ticket.remaining!==undefined&&<p>{t.roomLeft} {ticket.remaining}</p>}
 {!view?error?<button onClick={()=>R(retry+1)}>{t.roomRetry}</button>:<p>{t.roomBusy}</p>:<><h3>{t.seat} {view.seat}</h3>
 {view.phase==='lobby'&&<><p>{t.roomSeats} {view.players.length}/{view.capacity}</p>{host&&view.players.length===view.capacity?<PrimaryAction onClick={()=>send('start')}>{t.roomStart}</PrimaryAction>:t.roomWait}</>}
 {view.private&&(view.private.ready?t.roomWait:show?<><h2>{view.private.word||t.blank}</h2><PrimaryAction onClick={()=>send('ready')}>{t.roomReady}</PrimaryAction></>:<PrimaryAction onClick={()=>S(true)}>{t.reveal}</PrimaryAction>)}
 {view.phase==='clues'&&<><p>{t.clue}</p>{host&&<PrimaryAction onClick={()=>send('vote')}>{t.vote}</PrimaryAction>}</>}
 {view.phase==='vote'&&(view.voted?t.roomWait:<><p>{t.pick}</p>{view.players.filter(i=>i!==view.seat).map(i=><button key={i} onClick={()=>send('ballot',i)}>{t.seat} {i}</button>)}</>)}
 {view.result&&<><h3>{t.was} {t.seat} {view.mole}</h3>{view.result.tally.map(({seat,votes},i)=><div key={seat}>{t.seat} {seat}: {t.votes} {votes}, {t.points} {view.result?.scores[i].points}</div>)}<a download href={`/api/rooms/${ticket.id}/export?round=${view.round}`}>{t.roomJson}</a>{host&&<PrimaryAction onClick={()=>send('start')}>{t.replay}</PrimaryAction>}</>}
 </>}</>}
 {error&&<p role="alert">{error}</p>}<button onClick={exit}>{t.quit}</button></div>
}
