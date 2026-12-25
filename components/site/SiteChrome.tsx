"use client"
import {Header,Footer} from '../Layout'
import {usePathname} from "next/navigation"
import type {SiteConfig} from "@/lib/site-config"
import {uiStringsFor} from '@/lib/ui-strings'
export function SiteHeader({config,currentPath}: {config: SiteConfig; currentPath?: string}){
 const pathname=usePathname()
 const path=currentPath || pathname
 return <><a href="#main" className="skip-game">{uiStringsFor(config.language).skipGame}</a><Header brand={<a href="/"><img src={config.brandLogo || undefined} width={40} height={40} alt=""/>{config.brandName}</a>} links={config.nav.map(link=><a key={link.href} href={link.href} aria-current={link.href===path?'page':undefined}>{link.label}</a>)}/></>
}
export function SiteFooter({config}: {config: SiteConfig}){return <Footer smallprint={config.footerNote}>{config.footerGroups?.map(g=><div key={g.title}><strong>{g.title}</strong>{g.links.map(l=><a key={l.href} href={l.href}>{l.label}</a>)}</div>)}</Footer>}
