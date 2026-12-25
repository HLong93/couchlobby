'use client'
import {useState} from 'react'
import type {UiStrings} from '@/lib/ui-strings'
export function ContactForm({t}:{t:UiStrings}){
 const [busy,setBusy]=useState(false),[status,setStatus]=useState('')
 return <form className="support" data-shipsite-contact data-clarity-mask="true" aria-busy={busy} onSubmit={async event=>{
 event.preventDefault();if(busy)return
 const form=event.currentTarget,fields=new FormData(form)
 setBusy(true);setStatus(t.sendingNote)
 try{const res=await fetch('/api/_site/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(fields))});if(!res.ok||!(await res.json()).ok)throw Error();form.reset();setStatus(t.sentNote)}catch{setStatus(t.failedNote)}finally{setBusy(false)}
 }}><label>{t.replyEmail}<input type="email" name="email" autoComplete="email" required maxLength={254} readOnly={busy}/></label><label>{t.contactMessage}<textarea rows={5} name="message" required maxLength={8000} readOnly={busy}/></label><button className="ss-primary" disabled={busy} type="submit">{busy?t.sendingNote:t.sendNote}</button><p role="status" aria-live="polite" data-shipsite-status>{status}</p></form>
}
