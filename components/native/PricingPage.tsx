import {siteConfig} from "@/lib/site-config"
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section,inline,Faq,Plans} from '../Layout'
import {ContactForm} from './ContactForm'
import {uiStringsFor} from '@/lib/ui-strings'
import c from '@/content/pricing.json'
export default function PricingPage(){const t=uiStringsFor('en');return <><SiteHeader config={siteConfig} currentPath="/pricing/"/><main className="inside" id="main"><Section level={1} title={c.h1} lead={inline(c.heroText)}></Section>{c.sections.map(s=><Section key={s.id} id={s.id} title={s.title} lead={inline(s.body)}>
 {s.items&&<Plans periods={{month:t.monthChoice,year:t.yearChoice}}>{s.items.map((a,i)=><article className="rate" key={i}><h3>{a.title}</h3><p>{a.body}</p>{i?<strong>{t.pausedHost}</strong>:<a href="/">{c.ctas[0].label}</a>}</article>)}</Plans>}
 {s.table&&<div className="ss-scroll"><table><caption>{s.table.caption}</caption><thead><tr>{s.table.columns.map(h=><th key={h}>{h}</th>)}</tr></thead><tbody>{s.table.rows.map(r=><tr key={r.recordKey}>{r.cells.map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody></table></div>}
 </Section>)}<Section><Faq items={c.faq}/></Section></main><SiteFooter config={siteConfig}/></>}
