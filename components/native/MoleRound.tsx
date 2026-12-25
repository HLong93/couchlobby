'use client'
import {useEffect,useState} from 'react'
import {PrimaryAction} from '../Layout'
import type {UiStrings} from '@/lib/ui-strings'
import {deal,scoreMole} from './mole'
import {track} from '@/lib/shipsite-events'
const words=['Lighthouse','Bicycle','Snowman','Fireworks','Rainbow','Umbrella','Submarine','Carousel','Compass','Trampoline','Hourglass','Jellyfish','Volcano','Telescope','Aquarium','Pineapple']
export default function MoleRound({n,t,sample=false,onExit}:{n:number,t:UiStrings,sample?:boolean,onExit:()=>void}){
 const [card,setCard]=useState(()=>sample?{word:words[0],mole:n-1}:deal(n,words))
 const [step,next]=useState(0)
 const [shown,show]=useState(false)
 const [votes,setVotes]=useState<number[]>(sample?[3,3,3,0]:[])
 const [exported,setExported]=useState(false)
 const [choice,pick]=useState(-1)
 const [totals,setTotals]=useState(()=>Array(n).fill(0) as number[])
 useEffect(()=>{
 const conceal=()=>{show(false);pick(-1)}
 const events=['blur','pagehide','popstate','visibilitychange']
 events.forEach(e=>window.addEventListener(e,conceal,e!=="blur"))
 return ()=>events.forEach(e=>window.removeEventListener(e,conceal,e!=="blur"))
 },[])
 const ballot=step>n,seat=ballot?votes.length:step
 const result=votes.length===n?scoreMole(votes,card.mole):null
 const label=(i:number)=>`${t.seat} ${i+1}`
 const verdict=result?.caught?t.caught:t.escaped
 const scores=totals.map((v,i)=>v+(result?.points[i]??0))
 const text=[verdict,...scores.map((v,i)=>`${label(i)}: ${v}`)].join('\n')
 function advance(){
 if(ballot){
 if(choice<0||choice===seat)return
 setVotes([...votes,choice]);pick(-1)
 if(votes.length+1===n&&!sample)track('task_complete',{operation:'round'})
 }else next(step+1)
 show(false)
 }
 return <div className="round" data-clarity-mask="true" data-shipsite-sample={sample||undefined}>
 {sample&&<strong>{t.practice}</strong>}
 {result?<div data-state="result" data-tool-output="round">
 <h2>{verdict}</h2><p>{t.was} {label(result.mole)}</p>
 <table><thead><tr><th>{t.votes}</th><th>{t.points}</th></tr></thead><tbody>{scores.map((s,i)=><tr key={i}><td data-tally>{label(i)}: {result.counts[i]} {result.counts[i]===1?t.voteUnit:t.votesUnit}</td><td data-scores>{label(i)}: {s} {s===1?t.pointUnit:t.pointsUnit}</td></tr>)}</tbody></table>
 <button className="quiet" onClick={()=>setExported(!exported)}>{exported?t.closeExport:t.exportResult}</button>
 {exported&&<div data-export>{scores.map((s,i)=><div key={i}>{label(i)}: {s} {s===1?t.pointUnit:t.pointsUnit}</div>)}<a download="CouchLobby.txt" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(text)}>{t.save}</a></div>}
 {!sample&&<>
 <PrimaryAction onClick={()=>{setExported(false);setCard(deal(n,words.filter(w=>w!==card.word)));setTotals(scores);next(0);setVotes([]);track('task_start',{operation:'round'})}}>{t.replay}</PrimaryAction></>}
 </div>:step===n?<><h2>{t.clue}</h2><PrimaryAction onClick={()=>next(n+1)}>{t.vote}</PrimaryAction></>:!shown?<>
 <h2 data-seat>{t.pass} {label(seat)}</h2><progress max={2*n} value={ballot?n+seat:seat}/>
 <PrimaryAction onClick={()=>show(true)}>{ballot?t.readyVote:t.reveal}</PrimaryAction></>:ballot?<>
 <h2>{label(seat)}: {t.pick}</h2><div className="ballot">{totals.map((_,i)=>i!==seat&&<button key={i} aria-pressed={choice===i} onClick={()=>pick(i)}>{label(i)}</button>)}</div>
 <PrimaryAction aria-disabled={choice<0} onClick={advance}>{choice<0?t.chooseSeat:t.confirm}</PrimaryAction></>:<>
 <h2>{seat===card.mole?t.blank:card.word}</h2>{seat!==card.mole&&<p>{t.secret}</p>}
 <PrimaryAction onClick={advance}>{t.hide}</PrimaryAction></>}
 <button className="quiet" onClick={onExit}>{t.quit}</button>
 </div>
}
