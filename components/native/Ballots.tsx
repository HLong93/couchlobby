'use client'
import {useEffect,useState} from 'react'
import {PrimaryAction} from '../Layout'
import type {UiStrings} from '@/lib/ui-strings'
export type TableProps={id:number,n:number,t:UiStrings,exit:()=>void}
export function shuffle<T>(input:T[]){const a=input.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function Scores({scores,t,replay}:{scores:number[],t:UiStrings,replay:()=>void}){
 const lines=scores.map((s,i)=>`${t.seat} ${i+1}: ${s} ${t.points} (${s>0&&s===Math.max(...scores)?t.winRound:t.lossRound})`)
 return <div data-state="result"><h3>{t.points}</h3>{lines.map(line=><div key={line}>{line}</div>)}<PrimaryAction onClick={replay}>{t.replay}</PrimaryAction><a download="scores.txt" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(lines.join('\n'))}>{t.save}</a></div>
}
export default function Ballots(props:TableProps){const [round,R]=useState(0);return <Ballot key={round} {...props} replay={()=>R(round+1)}/>}
function Ballot({id,n,t,exit,replay}:TableProps&{replay:()=>void}){
 const [seat,S]=useState(0),[open,O]=useState(false),[answers,A]=useState<string[]>([]),[votes,V]=useState<number[]>([]),[text,T]=useState(''),[rank,R]=useState<number[]>([]),[finished,F]=useState(false)
 const seats=Array.from({length:n},(_,i)=>i),bluff=id===4,wit=id===5,likely=id===6,dial=id===10,order=id===11,major=id===12
 const [seed]=useState(()=>Math.floor(Math.random()*3)),[deck]=useState(()=>shuffle(Array.from({length:10},(_,i)=>i))),[ballot]=useState(()=>shuffle([...seats,n]))
 const [prompt,truth]=t.bluffs.split('|')[seed].split(':'),[clue,target]=t.dials.split('|')[seed].split(':'),things=t.sizes.split('|'),writing=bluff?answers.length<n:wit&&answers.length<2
 const labels=major?t.sides.split('|'):[...seats.map(i=>likely?`${t.seat} ${i+1}`:answers[i]),truth]
 const options=major?[0,1]:ballot.filter(i=>i!==seat&&(bluff||i<n)&&(!wit||i<2))
 const question=bluff?prompt:wit?t.jokes.split('|')[seed]:likely?t.likely.split('|')[seed]:dial?clue:order?t.rankRule:t.majorRule
 useEffect(()=>{const hide=()=>O(false);const events=['pagehide','popstate','visibilitychange'];events.forEach(e=>window.addEventListener(e,hide));return()=>events.forEach(e=>window.removeEventListener(e,hide))},[])
 function submit(v:number){V([...votes,v]);S(seat+1);F(seat+1===n);O(false);T('');R([])}
 function write(){const next=[...answers,text.trim()];A(next);S(wit&&next.length===2?2:next.length%n);O(false);T('')}
 const count=(i:number)=>votes.filter(v=>v===i).length
 const winners=(major?[0,1]:seats).filter(i=>(major?[0,1]:seats).every(j=>count(j)<=count(i)))
 const scores=seats.map(i=>bluff?count(i)+Number(votes[i]===n):wit?count(i):dial?Number(votes.every(v=>Math.abs(v-Number(target))>=Math.abs(votes[i]-Number(target)))):order?votes[i]:Number(winners.length===1&&winners[0]===votes[i]))
 const duplicate=bluff&&[truth,...answers].some(a=>a.toLowerCase()===text.trim().toLowerCase())
 return <div className="daily" data-clarity-mask="true"><h2>{t.gameNames.split('|')[id]}</h2>
 {finished?<><p>{dial?`${clue}: ${target}%`:order?things.join(' < '):bluff?`${prompt}: ${truth}`:question}</p>{!dial&&!order&&labels.map((a,i)=>a&&(bluff||i<n)&&<div key={i}>{a}: {count(i)} {t.votes}</div>)}<Scores scores={scores} replay={replay} t={t}/></>:!open?<><h3>{t.pass} {t.seat} {seat+1}</h3><PrimaryAction onClick={()=>O(true)}>{t.openTurn}</PrimaryAction></>:<><h3>{question}</h3>
 {writing?<><label>{bluff?t.fakeDef:t.witAnswer}<input autoComplete="off" maxLength={90} value={text} onChange={e=>T(e.target.value)}/></label>{duplicate&&<p>{t.changeDef}</p>}<PrimaryAction disabled={!text.trim()||duplicate} onClick={write}>{t.hide}</PrimaryAction></>:dial?<><label>{t.dialRule}<input type="number" min="0" max="100" value={text} onChange={e=>T(e.target.value)}/></label><PrimaryAction disabled={!text||+text<0||+text>100} onClick={()=>submit(+text)}>{t.confirm}</PrimaryAction></>:order?<><h3>{things[deck[rank.length]]}</h3><div className="dailyGrid">{deck.map((_,i)=><button key={i} disabled={rank.includes(i)} onClick={()=>{const next=[...rank,i];if(next.length<10)R(next);else submit(next.reduce((sum,p,j)=>sum+next.slice(0,j).filter((q,k)=>(q-p)*(deck[k]-deck[j])>0).length,0))}}>{i+1} {rank.includes(i)?things[deck[rank.indexOf(i)]]:''}</button>)}</div></>:<><p>{bluff?t.findTruth:wit?t.pickWit:t.majorRule}</p>{options.map(i=><button key={i} onClick={()=>submit(i)}>{labels[i]}</button>)}</>}
 </>}<button onClick={exit}>{t.quit}</button></div>
}
