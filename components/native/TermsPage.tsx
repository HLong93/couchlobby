import {siteConfig} from "@/lib/site-config"
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {Section,inline,Faq,Plans} from '../Layout'
import {ContactForm} from './ContactForm'
import {uiStringsFor} from '@/lib/ui-strings'
import c from '@/content/terms.json'
export default function TermsPage(){const t=uiStringsFor('en');return <><SiteHeader config={siteConfig} currentPath="/terms/"/><main className="inside" id="main"><Section level={1} title={c.h1} lead={inline(c.heroText)}><div className="split"><nav>{c.sections.map(s=><a key={s.id} href={"#"+s.id}>{s.title}</a>)}</nav><div>{c.sections.map(s=><article key={s.id} id={s.id}><h2>{s.title}</h2><p>{inline(s.body)}</p></article>)}</div></div><a href="/">{t.freePlay}</a></Section></main><SiteFooter config={siteConfig}/></>}
