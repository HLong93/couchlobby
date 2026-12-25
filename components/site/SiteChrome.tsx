import {Header,Footer} from '../Layout'
import {AccountArea} from '../AccountArea'
import config from '@/lib/site-config.json'
import {uiStringsFor} from '@/lib/ui-strings'
export function SiteHeader({path}:{path:string}){
 return <><a href="#main" className="skip-game">{uiStringsFor(config.language).skipGame}</a><Header brand={<a href="/"><img src={config.brandLogo} width={40} height={40} alt=""/>{config.brandName}</a>} links={config.nav.map(link=><a key={link.href} href={link.href} aria-current={link.href===path?'page':undefined}>{link.label}</a>)} actions={<AccountArea/>}/></>
}
export function SiteFooter(){return <Footer smallprint={config.footerNote}>{config.footerGroups.map(g=><div key={g.title}><strong>{g.title}</strong>{g.links.map(l=><a key={l.href} href={l.href}>{l.label}</a>)}</div>)}</Footer>}
