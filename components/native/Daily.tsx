'use client'
import {useState} from 'react'
import type {UiStrings} from '@/lib/ui-strings'
import {PrimaryAction} from '../Layout'
const words='pearl sheep plant crane spoon chair toast flute ocean coral green brick shore bread steam swarm slate storm light gloom world paint chime otter'.split(' ')
const pools=['oak elm maple pine','flute harp drum cello','red green blue pink','peach plum lime pear',' Mars Venus Earth Saturn','tin gold lead iron','lion tiger leopard cheetah','rook knight king pawn','rice wheat oats barley','rose lily tulip daisy','elbow knee wrist ankle','Paris Rome London Tokyo'].map(x=>x.trim().split(' '))
const lists=['Birds|duck crow hen|eagle owl hawk|puffin ibis tern','Fruits|apple pear banana|plum mango kiwi|quince lychee durian','Trees|oak pine maple|elm ash fir|baobab larch yew','Metals|iron gold silver|copper zinc lead|tungsten iridium osmium','Sports|soccer tennis baseball|golf hockey rugby|curling archery squash']
export function feedback(answer:string,guess:string){const rest=[...answer],marks=rest.map((c,i)=>{if(c===guess[i]){rest[i]='';return '✓'}return '×'});return marks.map((m,i)=>{const j=rest.indexOf(guess[i]);if(m==='✓'||j<0)return m;rest[j]='';return '~'}).join(' ')}
export default function Daily({t,id,exit}:{t:UiStrings,id:number,exit:()=>void}){
 const [day]=useState(()=>Math.floor(Date.now()/86400000)),[input,set]=useState(''),[tries,save]=useState<string[]>([]),[picked,pick]=useState<string[]>([]),[found,solve]=useState<number[]>([]),[miss,fail]=useState(0),[error,warn]=useState('')
 const five=id===25,groups=id===26,answer=words[day%words.length],sets=Array.from({length:4},(_,i)=>pools[(day+i*5)%pools.length]),[topic,...bands]=lists[day%lists.length].split('|'),guess=input.trim().toLowerCase(),score=bands.findIndex(b=>b.split(' ').includes(tries[0]))+1
 const won=five?tries.includes(answer):groups?found.length===4:tries.length>0,end=won||miss===4||tries.length===6
 function submit(){warn('');if(groups){if(picked.length!==4)return warn(t.dailyFour);const key=sets.findIndex(s=>picked.every(w=>s.includes(w)));if(key<0)fail(miss+1);else solve([...found,key]);pick([]);return}
 if(five&&!/^[a-z]{5}$/.test(guess))return warn(t.dailyLetters);if(!guess)return warn(t.dailyEmpty);save([...tries,guess]);set('')}
 return <div className="daily" data-clarity-mask="true"><h2>{t.gameNames.split('|')[id]}</h2><p>{five?t.dailyFive:groups?t.dailyGroup:`${topic}: ${t.dailyRare}`}</p>
 {five&&tries.map((g,i)=><p key={i}><b>{g.toUpperCase()}</b> {feedback(answer,g)}</p>)}
 {groups&&<><p role="status">{t.dailyMiss}: {miss}/4</p>{found.map(i=><p key={i}>{sets[i].join(', ')}</p>)}</>}
 {end?<div role="status"><h3>{won?t.dailyDone:t.dailyOut}</h3>{five?<p>{t.dailyAnswer}: {answer}</p>:groups?sets.map((s,i)=>found.includes(i)?null:<p key={i}>{s.join(', ')}</p>):<><p>{tries[0]} — {t.points}: {score}</p>{bands.map((b,i)=><p key={i}>{i+1}: {b}</p>)}{t.dailyZero}</>}<p>{t.dailyNext}</p></div>:<form onSubmit={e=>{e.preventDefault();submit()}}>{groups?<div className="wordGrid">{Array.from({length:16},(_,i)=>(i*7+day)%16).map(k=>{const j=Math.floor(k/4),w=sets[j][k%4],active=picked.includes(w);return found.includes(j)?null:<button type="button" key={w} aria-pressed={active} onClick={()=>pick(active?picked.filter(v=>v!==w):picked.length<4?[...picked,w]:picked)}>{w}</button>})}</div>:<label>{t.dailyGuess}<input autoComplete="off" maxLength={five?5:40} value={input} onChange={e=>set(e.target.value)}/></label>}{error&&<p role="alert">{error}</p>}<PrimaryAction type="submit" aria-disabled={groups?picked.length!==4:!guess}>{groups&&picked.length!==4?t.dailyFour:!groups&&!guess?t.dailyEmpty:t.dailyCheck}</PrimaryAction></form>}
 <button className="quiet" onClick={exit}>{t.quit}</button></div>
}
