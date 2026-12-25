import {siteConfig} from "@/lib/site-config"
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section,inline,Faq,Plans} from '../Layout'
import {ContactForm} from './ContactForm'
import {uiStringsFor} from '@/lib/ui-strings'
import c from '@/content/refund.json'
export default function RefundPage(){const t=uiStringsFor('en');return <><SiteHeader config={siteConfig} currentPath="/refund/"/><main className="inside" id="main"><Section level={1} title={c.h1} lead={inline(c.heroText)}><a href="/contact/">{t.sendNote}</a>{c.sections.map(s=><article key={s.id} id={s.id}><h2>{s.title}</h2><p>{inline(s.body)}</p></article>)}<a href="/">{t.freePlay}</a></Section></main><SiteFooter config={siteConfig}/></>}
