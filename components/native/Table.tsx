'use client'
import {useState,useEffect,type PointerEvent} from 'react'
import {Scores,shuffle,type TableProps} from './Ballots'
import {PrimaryAction} from '../Layout'
export default function Table(p:TableProps){const [key,K]=useState(0);return <Round key={key} {...p} replay={()=>K(key+1)}/>}
function Round({id,n,t,exit,replay}:TableProps&{replay:()=>void}){
 const seats=Array.from({length:n},(_,i)=>i),ins=id===1,place=id===2,grid=id===3,fake=id===7,relay=id===8,quick=id===9,agents=id===19,coop=id===20,ban=id===21
 const [spy]=useState(()=>shuffle(seats.slice(Number(ins)))[0]),[words]=useState(()=>shuffle((place?t.placeDeck:t.artDeck).split('|')).slice(0,9)),[target]=useState(()=>Math.floor(Math.random()*9)),answer=words[target]
 const [team]=useState(()=>shuffle([0,0,0,0,1,1,1,1,2])),[tiles,T]=useState<number[]>([]),[stage,S]=useState('deal'),[seat,A]=useState(0),[open,O]=useState(false),[votes,V]=useState<number[]>([]),[text,X]=useState(''),[clues,C]=useState<string[]>([]),[scores,F]=useState<number[]>(),[ink,I]=useState<string[]>([]),[deadline,D]=useState(0),[now,N]=useState(0)
 const value=text.trim().toLowerCase(),correct=value===answer.toLowerCase(),side=seat%2,seconds=Math.max(0,Math.ceil((deadline-now)/1000)),drawing=fake||quick||relay&&seat%2===0
 useEffect(()=>{const hide=()=>O(false);window.addEventListener('blur',hide);document.addEventListener('visibilitychange',hide);return()=>{window.removeEventListener('blur',hide);document.removeEventListener('visibilitychange',hide)}},[])
 useEffect(()=>{if(!deadline||scores)return;const timer=setInterval(()=>N(Date.now()),200);return()=>clearInterval(timer)},[deadline,scores])
 function next(s:string,a=0){S(s);A(a);O(false);X('')}
 function finish(ok:boolean){F(seats.map(i=>Number(!(ins&&i===0)&&(i===spy?!ok:ok))))}
 function all(ok:boolean){F(seats.map(()=>Number(ok)))}
 function vote(i:number){const list=[...votes,i];V(list);if(seat<n-1)return next('vote',seat+1);const tally=seats.map(j=>list.filter(v=>v===j).length),caught=tally.every((v,j)=>j===spy||v<tally[spy]);if(place&&caught)next('rescue',spy);else finish(caught)}
 function point(e:PointerEvent<SVGSVGElement>){const r=e.currentTarget.getBoundingClientRect();return `${(e.clientX-r.left)*400/r.width},${(e.clientY-r.top)*240/r.height} `}
 const pad=<svg className="sketch" viewBox="0 0 400 240" aria-label={t.boardDraw} role="img" onPointerDown={e=>{if(!drawing||stage!=='deal'||fake&&ink.length>seat||quick&&!seconds||!e.isPrimary)return;e.currentTarget.setPointerCapture(e.pointerId);I([...ink,point(e)])}} onPointerMove={e=>{if(e.currentTarget.hasPointerCapture(e.pointerId)&&(!quick||seconds)){const p=point(e);I(a=>a.map((v,i)=>i===a.length-1?v+p:v))}}}>{ink.map((p,i)=><polyline key={i} points={p} stroke="#102c31" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none"/>)}</svg>
 const field=<label>{coop&&seat<n-1?t.oneClue:t.rushInput}<input autoComplete="off" value={text} maxLength={55} onChange={e=>X(e.target.value)}/></label>
 const name=(i:number)=>`${t.seat} ${i+1}`,last=seat===n-1
 function body(){
 if(scores)return <><h3>{answer}</h3>{votes.length>0&&<p>{t.hiddenSeat} {spy+1}</p>}{relay&&<p>{clues.join(' / ')}</p>}<Scores scores={scores} t={t} replay={replay}/></>
 if(stage==='questions')return <><p>{t.askJudge}</p><button onClick={()=>next('vote',1)}>{t.yesRush}</button><button onClick={()=>all(false)}>{t.missedRush}</button></>
 if(!open)return <><h3>{name(seat%n)}</h3><PrimaryAction onClick={()=>O(true)}>{t.openTurn}</PrimaryAction></>
 if(stage==='vote')return <><p>{t.voteSpy}</p>{fake&&pad}{seats.filter(i=>i!==seat&&(!ins||i!==0)).map(i=><button key={i} onClick={()=>vote(i)}>{name(i)}</button>)}</>
 if(stage==='rescue')return <>{field}<button disabled={!value} onClick={()=>finish(!correct)}>{t.dailyGuess}</button></>
 if(agents)return <><p>{t.agentRules} {side+1}</p><div className="tileSet">{words.map((w,i)=><button key={i} disabled={stage==='deal'||tiles.includes(i)} onClick={()=>{const a=[...tiles,i];T(a);const winner=team[i];if(winner<2&&team.every((v,j)=>v!==winner||a.includes(j)))F(seats.map(j=>Number(j%2===winner)));else next('deal',1-side)}}>{w} {(stage==='deal'||tiles.includes(i))&&(team[i]===2?'–':team[i]+1)}</button>)}</div>{stage==='deal'&&<button onClick={()=>next('guess',seat+2)}>{t.passRush}</button>}</>
 if(coop)return <>{last?<p>{clues.filter(c=>clues.indexOf(c)===clues.lastIndexOf(c)).join(', ')||t.noClues}</p>:<h3>{answer}</h3>}{field}<button disabled={!value||!last&&(/\s/.test(value)||correct)} onClick={()=>{if(last)return all(correct);C([...clues,value]);next('deal',seat+1)}}>{last?t.dailyGuess:t.passRush}</button></>
 if(ban)return <><p>{t.banRules}</p><h3>{answer}</h3><p>{t.forbid} {t.banDeck.split('|')[t.artDeck.split('|').indexOf(answer)]}</p><button onClick={()=>F(seats.map(i=>Number(i%2===0)))}>{t.yesRush}</button><button onClick={()=>all(false)}>{t.banFail}</button></>
 if(quick)return !deadline?<><h3>{answer}</h3><button onClick={()=>{N(Date.now());D(Date.now()+60000)}}>{t.startRush}</button></>:<><p>{seconds||t.timeUp} {t.artistRules}</p>{pad}{seconds>0&&seats.slice(1).map(i=><button key={i} onClick={()=>F(seats.map(j=>Number(j===0||j===i)))}>{name(i)}</button>)}<button onClick={()=>all(false)}>{t.missedRush}</button></>
 if(relay)return <><p>{drawing?clues.at(-1)||answer:t.relayGuess}</p>{pad}{!drawing&&field}<button disabled={drawing?!ink.length:!value} onClick={()=>{if(!drawing){C([...clues,value]);I([]);if(last||seat===n)return all(correct)}next('deal',seat+1)}}>{t.passRush}</button></>
 return <><p>{ins?seat===0?t.judge:seat===spy?t.insider:t.seeker:spy===seat?t.blendIn:t.keepSecret}</p>{(ins?seat===0||spy===seat:spy!==seat)&&<h3>{answer}</h3>}{fake&&pad}{grid?<><p>{t.gridRules}</p><div className="tileSet">{words.map((w,i)=><button key={i} disabled={i===target&&seat!==spy} onClick={()=>{T([...tiles,i]);next(last?'vote':'deal',last?0:seat+1)}}>{w} {tiles.includes(i)&&'✓'}</button>)}</div></>:<><p>{fake?t.drawOnce:place?t.placeAsk:null}</p><button disabled={fake&&ink.length<=seat} onClick={()=>next(last?ins?'questions':'vote':'deal',last?0:seat+1)}>{t.passRush}</button></>}</>
 }
 return <div className="tablePlay"><h2>{t.gameNames.split('|')[id]}</h2>{body()}<button onClick={exit}>{t.otherGames}</button></div>
}
