'use client'
import {useState} from 'react'
import type {UiStrings} from '@/lib/ui-strings'
import {ToolFrame,PrimaryAction} from '../Layout'
import Room from './Room'
import Table from './Table'
import Timed from './Timed'
import Board from './Board'
import Ballots from './Ballots'
import Daily from './Daily'
import {matching} from './games'
import MoleRound from './MoleRound'
export default function Picker({t}:{t:UiStrings}){
 const [players,P]=useState('4'),[minutes,M]=useState('10'),[devices,D]=useState('one'),[mode,start]=useState('')
 const [selection,select]=useState(-1),n=Number(players),shared=devices==='one'
 const matches=Number.isInteger(n)&&Number.isInteger(+minutes)?matching(n,+minutes,shared):[],game=matches.find(g=>g.id===selection)??matches[0],names=t.gameNames.split('|')
 const valid=!!game,error=!Number.isInteger(n)||n<1||n>8?t.badPlayers:n===1&&!shared?t.badDevice:t.badTime
 const exit=()=>start('')
 return <div data-capability="picker" data-operation="match" data-state={mode && mode!=="sample" ? "success" : "ready"} data-tool="picker" data-clarity-mask="true"><ToolFrame label={t.findGame}>
 {mode?<div data-tool-output="picker">{mode==='room'?<Room n={n} t={t} exit={exit}/>:mode==='daily'&&game?<Daily id={game.id} t={t} exit={exit}/>:mode==='local'&&[2,4].includes(game.family)?<Ballots id={game.id} n={n} t={t} exit={exit}/>:mode==='local'&&[7,8].includes(game.family)?<Board id={game.id} n={n} t={t} exit={exit}/>:mode==='local'&&[5,10].includes(game.family)?<Timed id={game.id} n={n} t={t} exit={exit}/>:mode==='local'&&game.id!==0?<Table id={game.id} n={n} t={t} exit={exit}/>:<MoleRound n={mode==='sample'?4:n} sample={mode==='sample'} t={t} onExit={exit}/>}</div>:<>
 <div className="choices"><label>{t.playersLabel}<input type="number" min={1} data-tool-input="players" value={players} onChange={e=>{select(-1);P(e.target.value)}}/></label><label>{t.devicesLabel}<select data-tool-input="devices" value={devices} onChange={e=>{select(-1);D(e.target.value)}}><option value="one">{t.onePhone}</option><option value="each">{t.oneEach}</option></select></label><label>{t.minutesLabel}<input type="number" min={1} data-tool-input="minutes" value={minutes} onChange={e=>{select(-1);M(e.target.value)}}/></label></div>
 <div data-tool-output="picker" data-match="" role="status">{valid?<><div className="seats" aria-hidden="true">{Array.from({length:n},(_,i)=><i key={i} style={{transform:`rotate(${(i-(n-1)/2)*5}deg)`}}>{i+1}</i>)}</div><h2>{names[game.id]}</h2>{game.id===0?t.matchHint:`${game.minutes} ${t.approxTime}`}</>:error}</div>
 <PrimaryAction data-jtbd-action="picker" data-tool-primary="picker" aria-disabled={!valid} onClick={()=>valid&&game?start(game.family===9?'daily':'local'):document.querySelector<HTMLInputElement>(`[data-tool-input=${error===t.badPlayers?'players':error===t.badDevice?'devices':'minutes'}]`)?.focus()}>{valid?t.playHere:error}</PrimaryAction>
 <button className="quiet" onClick={()=>start('room')}>{t.roomLink}</button>
 {matches.length>1&&<details><summary>{t.otherGames}</summary><select aria-label={t.otherGames} value={game.id} onChange={e=>select(Number(e.target.value))}>{matches.map(g=><option value={g.id} key={g.id}>{names[g.id]} ({g.minutes} {t.approxTime})</option>)}</select></details>}
 </>}
 </ToolFrame>{!mode&&<div data-shipsite-sample="" data-tool="round"><p>{t.sampleHint}</p><button onClick={()=>start('sample')}>{t.tryRound}</button></div>}</div>
}
