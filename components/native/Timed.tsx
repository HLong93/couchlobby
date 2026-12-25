'use client'
import {useEffect,useState} from 'react'
import {Scores,shuffle,type TableProps} from './Ballots'
import {PrimaryAction} from '../Layout'

type Props=TableProps & { replay:()=>void }
export default function Timed(props:TableProps){
 const [round,R]=useState(0), Game=props.id===17?Bingo:Clock
 return <div className="daily rush"><h2>{props.t.gameNames.split('|')[props.id]}</h2><Game key={round} {...props} replay={()=>R(round+1)}/><button onClick={props.exit}>{props.t.quit}</button></div>
}
const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]]
function Bingo({n,t,replay}:Props){
 const [raw,set]=useState(''),[boards,deal]=useState<string[][]>([]),[calls,call]=useState<string[]>([])
 const songs=Array.from(new Map(raw.split('\n').map(x=>x.trim()).filter(Boolean).map(x=>[x.toLowerCase(),x])).values())
 const scores=boards.map(b=>Number(lines.some(row=>row.every(i=>calls.includes(b[i]))))),done=scores.includes(1)
 if(!boards.length)return <><label>{t.songList}<textarea rows={6} value={raw} maxLength={3000} onChange={e=>set(e.target.value)}/></label><p>{songs.length} / 9</p><button disabled={songs.length<9} onClick={()=>deal(Array.from({length:n},()=>shuffle(songs).slice(0,9)))}>{t.dealSongs}</button></>
 return <>{done?<Scores {...{t,replay,scores}}/>:<><p>{t.callSong}</p><div className="dailyGrid">{songs.map(x=><button key={x} disabled={calls.includes(x)} onClick={()=>call([...calls,x])}>{x}</button>)}</div></>}{boards.map((b,i)=><div key={i}>{t.seat} {i+1}<div className="songBoard">{b.map(x=><span key={x} className={calls.includes(x)?'marked':''}>{x}</span>)}</div></div>)}</>
}
function Clock({n,t,id,replay}:Props){
 const [scores,S]=useState<number[]>([]),[seat,A]=useState(0),[deadline,D]=useState(0),[now,N]=useState(0),[value,V]=useState(''),[points,P]=useState(0),[card,C]=useState(0),[rest,H]=useState(0),[used,U]=useState<string[]>([])
 const [alive,L]=useState(()=>Array.from({length:n},(_,i)=>i)),[deck]=useState(()=>shuffle(t.actDeck.split('|'))),[categories]=useState(()=>shuffle(t.rushCategories.split('|'))),[tasks]=useState(()=>shuffle(Array.from({length:8},(_,i)=>[Math.floor(Math.random()*7)+4,i+4])))
 const bomb=id===16,act=id===28,flash=id===13,dash=id===15,rare=id===18
 const duration=1000*(dash?5:bomb?12:act?30:flash?10:20),remaining=Math.max(0,deadline-now),expired=deadline>0&&!remaining
 useEffect(()=>{if(!deadline||expired)return;const timer=setInterval(()=>N(Date.now()),50);return ()=>clearInterval(timer)},[deadline,expired])
 function start(){const at=Date.now();N(at);D(at+(rest||duration));H(0)}
 function finish(s:number){S([...scores,s]);A(seat+1);D(0);V('');P(0);C(card+1)}
 if(scores.length===n||alive.length===1){const results=bomb?Array.from({length:n},(_,i)=>Number(alive.includes(i))):flash?scores.map(s=>s?1+scores.filter(x=>x<s).length:0):scores
 return <>{flash&&scores.map((s,i)=><p key={i}>{t.seat} {i+1}: {s?`${duration+1-s} ms`:t.missedRush}</p>)}<Scores t={t} replay={replay} scores={results}/></>}
 const word=value.trim().toLowerCase(),fragment=['ar','st','an','in','or','ea'][card%6],valid=word.includes(fragment)&&!used.includes(word)&&/^[a-z]+$/.test(word)
 const [a,b]=tasks[seat],prompt=flash?`${a} × ${b}`:bomb?fragment:act?deck[card%deck.length]:rare?t.rareAsk:categories[seat]
 const answers=Array.from(new Set(value.toLowerCase().split(/[,\n]/).map(x=>x.trim()).filter(Boolean)))
 function submit(){const left=deadline-Date.now();if(left<=0)return
 if(bomb){if(valid){U([...used,word]);V('');A(alive[(alive.indexOf(seat)+1)%alive.length]);C(card+1)}return}
 if(flash)finish(+word===a*b?left+1:0)
 else if(rare)finish(t.rareBank.split('|').findIndex(group=>group.split(',').includes(word))+1)
 else finish(answers.length)
 }
 return <><h3>{t.seat} {seat+1}</h3><p>{t.rushRules.split('|')[act?6:id-13]}</p>
 {!deadline?<PrimaryAction onClick={start}>{rest?t.resumeRush:t.startRush}</PrimaryAction>:<>
 <progress max={duration} value={remaining}/><strong>{(remaining/1000).toFixed(1)} s</strong>
 {!expired&&<h3>{prompt}</h3>}
 {dash?<><p>{t.judgeDash}</p><button onClick={()=>finish(1)}>{t.yesRush}</button><button onClick={()=>finish(0)}>{t.missedRush}</button></>:act?<><p>{t.points}: {points}</p>{expired?<button onClick={()=>finish(points)}>{t.endRush}</button>:<><button onClick={()=>{if(Date.now()<deadline){P(points+1);C(card+1)}}}>{t.yesRush}</button><button onClick={()=>C(card+1)}>{t.skipRush}</button><button onClick={()=>{H(Math.max(1,deadline-Date.now()));D(0)}}>{t.pauseRush}</button></>}</>:expired?<><p role="status">{bomb?t.bombOut:t.timeUp}</p><button onClick={()=>{if(!bomb){finish(id===14?answers.length:0);return}const next=alive.filter(i=>i!==seat);A(alive[(alive.indexOf(seat)+1)%alive.length]);L(next);V('');D(0);C(card+1)}}>{t.endRush}</button></>:<form onSubmit={e=>{e.preventDefault();submit()}}><label>{t.rushInput}<input autoFocus autoComplete="off" value={value} maxLength={512} onChange={e=>V(e.target.value)}/></label><button disabled={!word||(bomb&&!valid)}>{bomb?t.passRush:t.lockRush}</button></form>}
 </>}</>
}
