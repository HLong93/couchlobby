import {siteConfig} from "@/lib/site-config"
import {SiteHeader,SiteFooter} from '../site/SiteChrome'
import {HeroTool,Section,Faq,Points} from '../Layout'
import copy from '@/content/home.json'
import {uiStringsFor} from '@/lib/ui-strings'
import Picker from './Picker'
export default function HomePage(){return <><SiteHeader config={siteConfig} currentPath="/"/><main id="main"><HeroTool id="picker" title={copy.h1} lead={copy.heroText}><Picker t={uiStringsFor('en')}/></HeroTool>{copy.sections.map((s,i)=><Section key={s.id} id={"about-"+s.id} title={s.title} lead={s.body} band={i%2===1}>{(s.steps||s.items)&&<Points ordered={!!s.steps} items={s.steps||s.items||[]}/>}</Section>)}<Section><Faq items={copy.faq}/><a className="ss-primary" href="#picker">{copy.ctas[0].label}</a></Section></main><SiteFooter config={siteConfig}/></>}
