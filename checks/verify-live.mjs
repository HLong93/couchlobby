import { chromium, webkit } from 'playwright'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
const url=process.env.SHIPSITE_URL, engine=process.env.SHIPSITE_BROWSER||'chromium'
const browser=await ({chromium,webkit})[engine].launch(), controls=[],downloads=[],overflow=[],consoleErrors=[],failedRequests=[]
const pass=(name,detail)=>controls.push({name,detail,ok:true})
try{
for(const mobile of engine==='chromium'?[false,true]:[false]){
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile})
 p.setDefaultTimeout(6000)
 if(mobile)await p.addInitScript(()=>{delete Navigator.prototype.gpu})
 p.on('console',m=>{if(m.type()==='error'&&!/report.only/i.test(m.text()))consoleErrors.push(m.text())})
 p.on('pageerror',e=>consoleErrors.push(e.message))
 p.on('requestfailed',r=>{if(new URL(r.url()).origin===new URL(url).origin)failedRequests.push(r.url())})
 p.on('response',r=>{if(r.status()>=400&&new URL(r.url()).origin===new URL(url).origin)failedRequests.push(r.url())})
 const fit=async()=>{if(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth))overflow.push(p.url())}
 const loc=s=>p.locator(s),click=name=>p.getByRole('button',{name,exact:true}).click()
 const screen=async s=>{for(const el of await loc(s).all())assert(await el.evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight),s)}
 await p.goto(url,{waitUntil:'networkidle'})
 await fit();await screen('[data-tool-input],[data-tool-primary]')
 await loc('[data-tool-input=players]').fill('0');assert.equal(await loc('[data-tool-primary]').getAttribute('aria-disabled'),'true')
 await loc('[data-tool-input=players]').fill('5');await loc('[data-tool-input=devices]').selectOption('each');await loc('[data-tool-input=minutes]').fill('8')
 await loc('.ss-tool summary').click();await loc('.ss-tool details select').selectOption('0');assert.equal(await loc('[data-match] h2').innerText(),'Word Mole')
 pass('Picker','Five players in eight minutes')
 await loc('[data-tool-primary]').press('Enter')
 const cards=[]
 for(let i=1;i<=5;i++){
 assert.match(await loc('[data-seat]').innerText(),new RegExp('Seat '+i));await click('Reveal my card');cards.push(await loc('.round h2').innerText());await click('Hide and pass')
 }
 const mole=cards.findIndex(x=>/you are the mole/i.test(x))+1
 assert(mole>0);assert.equal(new Set(cards).size,2)
 await click('Start voting')
 for(let i=1;i<=5;i++){
 await click('Show my ballot');assert.equal(await loc('.ballot button').count(),4);await click('Seat '+(i===mole?mole%5+1:mole));await click('Lock vote')
 }
 await fit();assert.match(await loc('.round h2').innerText(),/caught/i)
 assert.match(await loc('[data-tally]').nth(mole-1).innerText(),/4 votes/i)
 pass('Private vote',mobile?'Phone':'Desktop')
 assert.equal(await loc('[download]').innerText(),'Export result');if(!mobile)await screen('[data-tool-output=round] h2,[download],.round .ss-primary')
 const [d]=await Promise.all([p.waitForEvent('download'),loc('[download]').click()]);const file=await readFile(await d.path());assert(file.toString().startsWith('The group caught'));assert.equal(file.toString().split('\n').length,6)
 downloads.push({name:d.suggestedFilename(),ok:true,type:'text/plain',bytes:file.length})
 for(let seat=1;seat<=5;seat++)assert.equal(await loc('[data-scores]').nth(seat-1).innerText(),'Seat '+seat+': '+(seat===mole?'0 points':'1 point'));pass('Export result','TXT and score table checked');await click('Play another round');assert.match(await loc('[data-seat]').innerText(),/Seat 1/);await click('Back to games');assert.equal(await loc('[data-tool-input=players]').inputValue(),'5')
 await loc('[data-tool=round] button').click();assert.match(await loc('.round h2').innerText(),/The group caught/);assert.match(await loc('.round').innerText(),/Seat 4/);await click('Back to games');pass('Replay and practice','Original settings restored')
 for(const path of ['pricing','privacy','terms','cookies','refund','refunds','contact']){await p.waitForLoadState("networkidle");await p.goto(new URL('/'+path+'/',url).href);await fit()}
 await loc('[name=email]').fill('qa@example.com');await loc('textarea[name=message]').fill('CouchLobby automated form delivery check. No reply needed.');await loc('form[data-shipsite-contact] button').click();await p.getByText(/Message saved/).waitFor();pass('Contact','Storage confirmed');await p.waitForLoadState("networkidle");await p.close()
}
}catch(e){console.error(e);process.exitCode=1}finally{await browser.close();console.log('VERIFY_LIVE '+JSON.stringify({controls,downloads,overflow,consoleErrors,failedRequests}));if(overflow.length||consoleErrors.length||failedRequests.length)process.exitCode=1}
