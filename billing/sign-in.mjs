export function render({site,landing,prices,client,nonce,route,challengeHash,sku}){
  const privacy=route==='privacy'
  const title=privacy?'Purchase privacy':sku?'Confirm your purchase':'Your purchases'
  const app=site==='audiobpmcalculator.com'?'LoopBatch':'Site Purchase Access'
  const eyebrow=privacy?'Account privacy':sku?'Table pass checkout':'Lounge member pass'
  const heroArt=`<figure class="cl-stage-art" aria-hidden="true">
<svg class="cl-hero-svg" viewBox="0 0 560 490" fill="none" xmlns="http://www.w3.org/2000/svg">
<defs>
<radialGradient id="clLampGlow" cx="50%" cy="14%" r="74%">
<stop offset="0%" stop-color="#FFE7A6" stop-opacity=".44"/>
<stop offset="34%" stop-color="#F4BC4B" stop-opacity=".2"/>
<stop offset="68%" stop-color="#C87D24" stop-opacity=".05"/>
<stop offset="100%" stop-color="#140A20" stop-opacity="0"/>
</radialGradient>
<radialGradient id="clLampPool" cx="50%" cy="50%" r="50%">
<stop offset="0%" stop-color="#FFE196" stop-opacity=".34"/>
<stop offset="55%" stop-color="#E7AA3B" stop-opacity=".11"/>
<stop offset="100%" stop-color="#0E4734" stop-opacity="0"/>
</radialGradient>
<radialGradient id="clFeltGrad" cx="50%" cy="32%" r="72%">
<stop offset="0%" stop-color="#1A6E51"/>
<stop offset="48%" stop-color="#0F4B37"/>
<stop offset="100%" stop-color="#07281D"/>
</radialGradient>
<linearGradient id="clWoodFrame" x1="0" y1="64" x2="0" y2="468" gradientUnits="userSpaceOnUse">
<stop offset="0%" stop-color="#44292B"/>
<stop offset="48%" stop-color="#291722"/>
<stop offset="100%" stop-color="#1B0F1A"/>
</linearGradient>
<linearGradient id="clBrass" x1="40" y1="50" x2="520" y2="460" gradientUnits="userSpaceOnUse">
<stop offset="0%" stop-color="#FCE5A2"/>
<stop offset="36%" stop-color="#E8B546"/>
<stop offset="70%" stop-color="#B98324"/>
<stop offset="100%" stop-color="#F6D072"/>
</linearGradient>
<linearGradient id="clShadeOuter" x1="280" y1="20" x2="280" y2="58" gradientUnits="userSpaceOnUse">
<stop offset="0%" stop-color="#C93725"/>
<stop offset="58%" stop-color="#961D14"/>
<stop offset="100%" stop-color="#5D100C"/>
</linearGradient>
<radialGradient id="clShadeInner" cx="50%" cy="40%" r="60%">
<stop offset="0%" stop-color="#FFF7D6"/>
<stop offset="55%" stop-color="#F6C558"/>
<stop offset="100%" stop-color="#B8741D"/>
</radialGradient>
<linearGradient id="clCardIvory" x1="0" y1="0" x2="1" y2="1">
<stop offset="0%" stop-color="#FFFDF7"/>
<stop offset="58%" stop-color="#F9EED7"/>
<stop offset="100%" stop-color="#EBD7B1"/>
</linearGradient>
<linearGradient id="clCardPurple" x1="0" y1="0" x2="1" y2="1">
<stop offset="0%" stop-color="#412264"/>
<stop offset="55%" stop-color="#291344"/>
<stop offset="100%" stop-color="#1A0B2D"/>
</linearGradient>
<linearGradient id="clCardRed" x1="0" y1="0" x2="1" y2="1">
<stop offset="0%" stop-color="#CE3926"/>
<stop offset="56%" stop-color="#A12014"/>
<stop offset="100%" stop-color="#73130C"/>
</linearGradient>
<linearGradient id="clEnamel" x1="0" y1="0" x2="0" y2="1">
<stop offset="0%" stop-color="#D73E2B"/>
<stop offset="100%" stop-color="#9F1F14"/>
</linearGradient>
<linearGradient id="clBrassCoin" x1="0" y1="0" x2="1" y2="1">
<stop offset="0%" stop-color="#FDE8A7"/>
<stop offset="52%" stop-color="#E2AE3F"/>
<stop offset="100%" stop-color="#A8741D"/>
</linearGradient>
<pattern id="clFeltWeave" width="10" height="10" patternUnits="userSpaceOnUse">
<path d="M0 10L10 0M-2 2L2 -2M8 12L12 8" stroke="#FFFFFF" stroke-opacity=".03" stroke-width=".75"/>
<circle cx="5" cy="5" r=".6" fill="#03130D" fill-opacity=".14"/>
</pattern>
<pattern id="clFiligree" width="12" height="12" patternUnits="userSpaceOnUse">
<path d="M6 0L12 6L6 12L0 6Z" stroke="#F5C761" stroke-opacity=".2" stroke-width=".75"/>
</pattern>
<filter id="clCardShadow" x="-24%" y="-18%" width="148%" height="150%">
<feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#03140E" flood-opacity=".54"/>
</filter>
<filter id="clChipShadow" x="-30%" y="-30%" width="160%" height="175%">
<feDropShadow dx="2" dy="6" stdDeviation="4" flood-color="#02110B" flood-opacity=".58"/>
</filter>
</defs>

<!-- Parlor Walnut & Brass Tabletop -->
<rect x="22" y="66" width="516" height="402" rx="34" fill="url(#clWoodFrame)" stroke="url(#clBrass)" stroke-width="1.6"/>
<rect x="30" y="74" width="500" height="386" rx="28" stroke="#F6CC6B" stroke-opacity=".18" stroke-width="1"/>
<rect x="42" y="86" width="476" height="362" rx="22" fill="url(#clFeltGrad)"/>
<rect x="42" y="86" width="476" height="362" rx="22" fill="url(#clFeltWeave)"/>
<rect x="43.5" y="87.5" width="473" height="359" rx="20.5" stroke="#03140E" stroke-opacity=".62" stroke-width="3"/>

<!-- Gold Inlaid Felt Borders & Corner Stars -->
<rect x="57" y="101" width="446" height="332" rx="15" stroke="#F4C35C" stroke-opacity=".34" stroke-width="1"/>
<rect x="63" y="107" width="434" height="320" rx="11" stroke="#F4C35C" stroke-opacity=".16" stroke-width="1" stroke-dasharray="2 5"/>
<path d="M116 338A168 168 0 0 1 444 338" stroke="#F4C35C" stroke-opacity=".17" stroke-width="1.1"/>
<path d="M138 338A146 146 0 0 1 422 338" stroke="#F4C35C" stroke-opacity=".1" stroke-width="1" stroke-dasharray="3 6"/>
<g fill="#F4C35C" fill-opacity=".62">
<path d="M77 115l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6Z"/>
<path d="M483 115l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6Z"/>
<path d="M77 407l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6Z"/>
<path d="M483 407l1.6 4.4 4.4 1.6-4.4 1.6-1.6 4.4-1.6-4.4-4.4-1.6 4.4-1.6Z"/>
</g>

<!-- Warm Lamplight Cone & Tabletop Pool -->
<path d="M204 54L68 386Q280 442 492 386L356 54Z" fill="url(#clLampGlow)"/>
<ellipse cx="280" cy="272" rx="194" ry="124" fill="url(#clLampPool)"/>

<!-- Grounded Card Fan Shadow -->
<ellipse cx="280" cy="364" rx="164" ry="24" fill="#03130D" fill-opacity=".5"/>
<ellipse cx="280" cy="356" rx="110" ry="15" fill="#020D09" fill-opacity=".44"/>

<!-- Card 1 (Far Left): Plush Royal Purple Back -->
<g transform="rotate(-25 280 398)" filter="url(#clCardShadow)">
<rect x="220" y="164" width="120" height="174" rx="11" fill="#F4E7CC" stroke="#CEB68B" stroke-width="1"/>
<rect x="226" y="170" width="108" height="162" rx="7" fill="url(#clCardPurple)"/>
<rect x="226" y="170" width="108" height="162" rx="7" fill="url(#clFiligree)"/>
<rect x="231" y="175" width="98" height="152" rx="5" stroke="#F4C35C" stroke-opacity=".55" stroke-width="1"/>
<rect x="235" y="179" width="90" height="144" rx="3.5" stroke="#F4C35C" stroke-opacity=".28" stroke-width=".8"/>
<circle cx="280" cy="251" r="24" fill="#1D0E33" stroke="#F4C35C" stroke-opacity=".65" stroke-width="1.1"/>
<path d="M280 233l4.2 13.8 13.8 4.2-13.8 4.2-4.2 13.8-4.2-13.8-13.8-4.2 13.8-4.2Z" fill="url(#clBrass)"/>
<circle cx="242" cy="186" r="1.8" fill="#F4C35C" fill-opacity=".7"/>
<circle cx="318" cy="186" r="1.8" fill="#F4C35C" fill-opacity=".7"/>
<circle cx="242" cy="316" r="1.8" fill="#F4C35C" fill-opacity=".7"/>
<circle cx="318" cy="316" r="1.8" fill="#F4C35C" fill-opacity=".7"/>
</g>

<!-- Card 5 (Far Right): Red Enamel Lacquer Back -->
<g transform="rotate(25 280 398)" filter="url(#clCardShadow)">
<rect x="220" y="164" width="120" height="174" rx="11" fill="#F4E7CC" stroke="#CEB68B" stroke-width="1"/>
<rect x="226" y="170" width="108" height="162" rx="7" fill="url(#clCardRed)"/>
<rect x="226" y="170" width="108" height="162" rx="7" fill="url(#clFiligree)"/>
<rect x="231" y="175" width="98" height="152" rx="5" stroke="#FCE29C" stroke-opacity=".65" stroke-width="1"/>
<rect x="235" y="179" width="90" height="144" rx="3.5" stroke="#FCE29C" stroke-opacity=".3" stroke-width=".8"/>
<path d="M280 223L304 251L280 279L256 251Z" fill="#7D150D" stroke="#F9D57C" stroke-opacity=".78" stroke-width="1.1"/>
<path d="M280 235l3.6 12.4 12.4 3.6-12.4 3.6-3.6 12.4-3.6-12.4-12.4-3.6 12.4-3.6Z" fill="url(#clBrass)"/>
<circle cx="242" cy="186" r="1.8" fill="#FCE29C" fill-opacity=".78"/>
<circle cx="318" cy="186" r="1.8" fill="#FCE29C" fill-opacity=".78"/>
<circle cx="242" cy="316" r="1.8" fill="#FCE29C" fill-opacity=".78"/>
<circle cx="318" cy="316" r="1.8" fill="#FCE29C" fill-opacity=".78"/>
</g>

<!-- Card 2 (Mid Left): Ivory Face with Crimson Star & Lounge Dial -->
<g transform="rotate(-12.5 280 394)" filter="url(#clCardShadow)">
<rect x="219" y="158" width="122" height="178" rx="11" fill="url(#clCardIvory)" stroke="#D4BC91" stroke-width="1.1"/>
<rect x="226" y="165" width="108" height="164" rx="7" stroke="#D7A742" stroke-opacity=".46" stroke-width=".9"/>
<path d="M237 174l2.1 5.9 5.9 2.1-5.9 2.1-2.1 5.9-2.1-5.9-5.9-2.1 5.9-2.1Z" fill="url(#clEnamel)"/>
<circle cx="237" cy="197" r="2.2" fill="#D5A037"/>
<path d="M323 306l2.1 5.9 5.9 2.1-5.9 2.1-2.1 5.9-2.1-5.9-5.9-2.1 5.9-2.1Z" fill="url(#clEnamel)"/>
<circle cx="280" cy="247" r="28" fill="#2A1642" fill-opacity=".09" stroke="#D5A037" stroke-opacity=".6" stroke-width="1"/>
<path d="M258 256a22 22 0 0 1 44 0Z" fill="#25133D" stroke="#D5A037" stroke-width="1.2"/>
<path d="M280 256L293 239" stroke="#F6CC6B" stroke-width="1.7" stroke-linecap="round"/>
<circle cx="280" cy="256" r="3.6" fill="url(#clEnamel)" stroke="#F6CC6B" stroke-width="1"/>
<path d="M280 223l2.2 6.2 6.2 2.2-6.2 2.2-2.2 6.2-2.2-6.2-6.2-2.2 6.2-2.2Z" fill="#D5A037"/>
</g>

<!-- Card 4 (Mid Right): Ivory Face with Plum & Red Enamel Crest -->
<g transform="rotate(12.5 280 394)" filter="url(#clCardShadow)">
<rect x="219" y="158" width="122" height="178" rx="11" fill="url(#clCardIvory)" stroke="#D4BC91" stroke-width="1.1"/>
<rect x="226" y="165" width="108" height="164" rx="7" stroke="#D7A742" stroke-opacity=".46" stroke-width=".9"/>
<path d="M323 174l2.1 5.9 5.9 2.1-5.9 2.1-2.1 5.9-2.1-5.9-5.9-2.1 5.9-2.1Z" fill="#2B1646"/>
<circle cx="323" cy="197" r="2.2" fill="#C43322"/>
<path d="M237 306l2.1 5.9 5.9 2.1-5.9 2.1-2.1 5.9-2.1-5.9-5.9-2.1 5.9-2.1Z" fill="#2B1646"/>
<path d="M280 216L305 247L280 278L255 247Z" fill="url(#clEnamel)" stroke="#D7A742" stroke-width="1.2"/>
<path d="M280 228l4 15 15 4-15 4-4 15-4-15-15-4 15-4Z" fill="#FFF7E4"/>
<circle cx="280" cy="247" r="2.8" fill="#2B1646"/>
<circle cx="280" cy="206" r="2.2" fill="#D5A037"/>
<circle cx="280" cy="288" r="2.2" fill="#D5A037"/>
</g>

<!-- Card 3 (Center Hero Card): Tactile CouchLobby Ace of Stars -->
<g filter="url(#clCardShadow)">
<rect x="214" y="146" width="132" height="190" rx="12" fill="url(#clCardIvory)" stroke="#D9C299" stroke-width="1.2"/>
<path d="M226 147h108a11 11 0 0 1 11 11v28Q280 174 215 198v-40a11 11 0 0 1 11-11Z" fill="#FFFFFF" fill-opacity=".44"/>
<rect x="222" y="154" width="116" height="174" rx="8" stroke="#D5A037" stroke-opacity=".68" stroke-width="1.1"/>
<rect x="226" y="158" width="108" height="166" rx="5.5" stroke="#2D164A" stroke-opacity=".18" stroke-width=".8"/>

<!-- Top-Left & Bottom-Right Pips -->
<path d="M235 166l2.3 6.7 6.7 2.3-6.7 2.3-2.3 6.7-2.3-6.7-6.7-2.3 6.7-2.3Z" fill="url(#clEnamel)"/>
<rect x="231" y="187" width="8" height="2" rx="1" fill="#D5A037"/>
<path d="M325 298l2.3 6.7 6.7 2.3-6.7 2.3-2.3 6.7-2.3-6.7-6.7-2.3 6.7-2.3Z" fill="url(#clEnamel)"/>
<rect x="321" y="292" width="8" height="2" rx="1" fill="#D5A037"/>

<!-- Sunburst Rays & Plush Purple Star Medallion -->
<g stroke="#D5A037" stroke-opacity=".42" stroke-width="1" stroke-linecap="round">
<line x1="280" y1="184" x2="280" y2="193"/>
<line x1="280" y1="283" x2="280" y2="292"/>
<line x1="236" y1="238" x2="244" y2="238"/>
<line x1="316" y1="238" x2="324" y2="238"/>
<line x1="248" y1="201" x2="254" y2="208"/>
<line x1="312" y1="201" x2="306" y2="208"/>
<line x1="248" y1="275" x2="254" y2="268"/>
<line x1="312" y1="275" x2="306" y2="268"/>
</g>
<ellipse cx="280" cy="238" rx="34" ry="42" fill="url(#clCardPurple)" stroke="url(#clBrass)" stroke-width="1.8"/>
<ellipse cx="280" cy="238" rx="29" ry="37" stroke="#F8D882" stroke-opacity=".35" stroke-width=".9" stroke-dasharray="2 3"/>
<path d="M280 213.8l5.2 19 19 5.2-19 5.2-5.2 19-5.2-19-19-5.2 19-5.2Z" fill="#F4C35C" fill-opacity=".28" transform="rotate(45 280 238)"/>
<path d="M280 203l6.8 28.2L315 238l-28.2 6.8L280 273l-6.8-28.2L245 238l28.2-6.8Z" fill="url(#clBrass)"/>
<path d="M280 214l3.5 20.5L304 238l-20.5 3.5L280 262l-3.5-20.5L256 238l20.5-3.5Z" fill="#FFF4CC"/>
<circle cx="280" cy="238" r="3.4" fill="url(#clEnamel)"/>

<!-- Red Enamel Club Ribbon -->
<rect x="252" y="294" width="56" height="15" rx="7.5" fill="url(#clEnamel)" stroke="#F6CE70" stroke-width=".9"/>
<circle cx="268" cy="301.5" r="1.6" fill="#FCE5A2"/>
<path d="M280 297.5l1.2 2.8 2.8 1.2-2.8 1.2-1.2 2.8-1.2-2.8-2.8-1.2 2.8-1.2Z" fill="#FFF4CC"/>
<circle cx="292" cy="301.5" r="1.6" fill="#FCE5A2"/>
</g>

<!-- Tactile Parlor Chips (Lower Left) -->
<g filter="url(#clChipShadow)">
<ellipse cx="116" cy="396" rx="26" ry="12" fill="#2A1542" stroke="#D9A842" stroke-width="1.2"/>
<ellipse cx="114" cy="389" rx="26" ry="12" fill="#F6E8CC" stroke="#C83524" stroke-width="1.2"/>
<ellipse cx="119" cy="381" rx="26" ry="12" fill="url(#clEnamel)" stroke="#F9D57C" stroke-width="1.4"/>
<ellipse cx="119" cy="381" rx="18" ry="7.8" stroke="#FCE5A2" stroke-opacity=".75" stroke-width="1" stroke-dasharray="4 4"/>
<path d="M119 376.2l1.6 3.5 5.4 1.3-5.4 1.3-1.6 3.5-1.6-3.5-5.4-1.3 5.4-1.3Z" fill="#FFF4CC"/>
</g>

<!-- Brass Parlor Coin & Token (Lower Right) -->
<g filter="url(#clChipShadow)">
<ellipse cx="448" cy="393" rx="23" ry="10.5" fill="#F5E7CA" stroke="#B68224" stroke-width="1.1"/>
<ellipse cx="436" cy="386" rx="22" ry="10" fill="url(#clBrassCoin)" stroke="#FFF0B8" stroke-width="1.1"/>
<ellipse cx="436" cy="386" rx="15" ry="6.5" stroke="#7A4F10" stroke-opacity=".42" stroke-width=".9"/>
<path d="M436 382l1.3 2.8 4.4 1.2-4.4 1.2-1.3 2.8-1.3-2.8-4.4-1.2 4.4-1.2Z" fill="#FFF8DC"/>
</g>

<!-- Warm Floating Star Glints in Lamplight -->
<g fill="#FFE8A8">
<path d="M138 164l2 5.5 5.5 2-5.5 2-2 5.5-2-5.5-5.5-2 5.5-2Z" fill-opacity=".75"/>
<path d="M424 152l1.8 4.8 4.8 1.8-4.8 1.8-1.8 4.8-1.8-4.8-4.8-1.8 4.8-1.8Z" fill-opacity=".8"/>
<path d="M168 126l1.2 3.4 3.4 1.2-3.4 1.2-1.2 3.4-1.2-3.4-3.4-1.2 3.4-1.2Z" fill-opacity=".5"/>
<path d="M402 204l1.1 3 3 1.1-3 1.1-1.1 3-1.1-3-3-1.1 3-1.1Z" fill-opacity=".55"/>
<circle cx="192" cy="144" r="1.6" fill-opacity=".55"/>
<circle cx="378" cy="136" r="1.8" fill-opacity=".6"/>
</g>

<!-- Overhead Red Enamel & Brass Parlor Pendant Lamp -->
<rect x="277" y="0" width="6" height="22" fill="url(#clBrass)"/>
<ellipse cx="280" cy="22" rx="12" ry="4.5" fill="url(#clBrassCoin)"/>
<path d="M198 54C210 26 236 19 280 19C324 19 350 26 362 54Z" fill="url(#clShadeOuter)" stroke="url(#clBrass)" stroke-width="1.6"/>
<path d="M214 50C226 30 247 25 280 25C313 25 334 30 346 50" stroke="#FFD6BE" stroke-opacity=".22" stroke-width="1.2" stroke-linecap="round"/>
<ellipse cx="280" cy="54" rx="82" ry="11" fill="url(#clShadeInner)" stroke="url(#clBrass)" stroke-width="1.8"/>
<ellipse cx="280" cy="56" rx="22" ry="5.5" fill="#FFFBE8"/>
</svg>
</figure>`
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="account-version" content="3"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title} | ${site}</title>
<style>
*{box-sizing:border-box}
[hidden]{display:none!important}
:root{
  --bg:#120A1B;--bg-deep:#0B0612;--surface:#1D112B;--felt:#0F4B37;--felt-deep:#082B1F;
  --gold:#F4C35C;--gold-soft:#FCE3A0;--fg:#FFF8EE;--muted:#D8CCE4;
  --red-top:#D03B28;--red-bot:#A62215;--red-edge:#4E0B06;
  --line:rgba(244,195,92,.24);--line-strong:rgba(244,195,92,.48);
  --serif:Georgia,'Palatino Linotype','Book Antiqua',serif;
  --sans:system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;
}
html,body{margin:0;min-height:100%;background:var(--bg);color:var(--fg)}
body{
  min-height:100vh;min-height:100svh;display:flex;flex-direction:column;
  font:15px/1.6 var(--sans);-webkit-font-smoothing:antialiased;
  background:
    radial-gradient(640px 440px at 74% 12%,rgba(244,195,92,.14),transparent 66%),
    radial-gradient(560px 420px at 14% 84%,rgba(196,52,36,.09),transparent 68%),
    radial-gradient(960px 680px at 50% 44%,#221335,var(--bg) 70%);
}
.cl-topbar{
  width:100%;padding:0 clamp(16px,4vw,44px);min-height:66px;
  display:flex;align-items:center;justify-content:space-between;gap:16px;
  background:rgba(16,9,25,.82);border-bottom:1px solid rgba(244,195,92,.14);
}
.brand{
  display:inline-flex;align-items:center;gap:9px;text-decoration:none;
  color:var(--fg);font:700 20px/1 var(--serif);letter-spacing:-.025em;
}
.brand svg{color:var(--gold);flex:none}
.cl-back{
  display:inline-flex;align-items:center;gap:6px;text-decoration:none;
  padding:8px 14px;border-radius:999px;font:600 13px/1.2 var(--sans);
  color:var(--gold-soft);background:rgba(244,195,92,.08);
  border:1px solid rgba(244,195,92,.3);transition:border-color .16s,background .16s;
}
.cl-back:hover{border-color:var(--gold);background:rgba(244,195,92,.15)}
main.cl-stage{
  flex:1;width:min(1100px,100%);margin:0 auto;
  padding:clamp(24px,4.5vw,56px) clamp(18px,4vw,44px) clamp(28px,4vw,48px);
  display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);
  align-items:center;gap:clamp(28px,5vw,68px);
}
main.cl-stage.is-privacy{
  display:block;width:min(720px,100%);
}
.cl-copy{min-width:0;max-width:460px;overflow-wrap:anywhere}
.is-privacy .cl-copy{
  max-width:none;padding:clamp(24px,4vw,42px);border-radius:24px;
  background:linear-gradient(160deg,rgba(40,22,61,.92),rgba(21,11,33,.96));
  border:1px solid var(--line);box-shadow:0 28px 80px rgba(4,1,10,.55);
}
.cl-eyebrow{
  display:flex;align-items:center;gap:12px;margin:0 0 16px;
  font:700 11.5px/1.3 var(--sans);letter-spacing:.16em;text-transform:uppercase;
  color:var(--gold);
}
.cl-eyebrow:before{content:"";width:24px;height:1.5px;background:var(--gold);opacity:.8;flex:none}
h1{
  margin:0;color:var(--fg);font:700 clamp(32px,4.4vw,46px)/1.08 var(--serif);
  letter-spacing:-.03em;
}
.is-privacy h1{font-size:clamp(28px,4vw,38px);margin-bottom:20px}
.cl-rule{
  width:56px;height:2px;margin:18px 0 0;border-radius:2px;
  background:linear-gradient(90deg,var(--gold),transparent);
}
p{color:var(--muted);margin:16px 0;font-size:15.5px;line-height:1.65}
p:empty,#google:empty{display:none}
.sku-line{
  display:inline-block;margin:20px 0 4px;padding:9px 15px;border-radius:11px;
  background:linear-gradient(155deg,rgba(19,86,62,.58),rgba(9,45,33,.72));
  border:1px solid rgba(244,195,92,.38);color:var(--gold-soft);
  font:600 14px/1.4 var(--sans);font-variant-numeric:tabular-nums;
}
#intro{margin:18px 0 6px;max-width:40ch}
#msg{
  margin:18px 0 6px;font:500 14px/1.55 var(--sans);
  font-variant-numeric:tabular-nums;color:var(--fg);
}
.cl-actions{
  display:flex;flex-direction:column;align-items:flex-start;gap:12px;
  margin:22px 0 6px;
}
#google{
  display:inline-flex;align-items:center;justify-content:center;
  width:fit-content;max-width:100%;padding:2px;line-height:0;
  background:#fff;border-radius:6px;
  box-shadow:0 12px 30px rgba(4,1,12,.48),0 0 0 1px rgba(244,195,92,.32);
}
a{color:var(--gold);text-underline-offset:4px}
a:hover{color:var(--gold-soft)}
a:focus-visible,button:focus-visible{outline:2px solid var(--gold);outline-offset:3px}
button{
  cursor:pointer;display:inline-flex;align-items:center;justify-content:center;
  min-height:46px;padding:0 22px;border-radius:12px;
  font:600 15px/1.2 var(--sans);transition:transform .12s,border-color .16s,filter .16s;
}
button:active:not(:disabled){transform:translateY(1px)}
button:disabled{opacity:.6;cursor:default}
#pay{
  width:min(310px,100%);min-height:50px;border:1px solid rgba(255,214,190,.28);
  color:#FFF9F2;
  background:linear-gradient(180deg,var(--red-top) 0%,var(--red-bot) 100%);
  box-shadow:inset 0 1px 0 rgba(255,226,204,.32),inset 0 -2px 0 rgba(72,10,6,.48),0 10px 26px rgba(130,22,12,.38);
}
#pay:hover:not(:disabled){filter:brightness(1.07)}
#out{
  min-width:144px;background:rgba(244,195,92,.06);color:var(--fg);
  border:1px solid var(--line-strong);
}
#out:hover:not(:disabled){border-color:var(--gold);background:rgba(244,195,92,.13)}
.privacy-body>a{
  display:inline-flex;align-items:center;justify-content:center;margin-top:10px;
  min-height:44px;padding:0 20px;border-radius:12px;text-decoration:none;
  font:600 14px/1.2 var(--sans);color:#FFF9F2;
  background:linear-gradient(180deg,var(--red-top) 0%,var(--red-bot) 100%);
  border:1px solid rgba(255,214,190,.26);
  box-shadow:inset 0 1px 0 rgba(255,226,204,.28),0 8px 22px rgba(130,22,12,.32);
}
.privacy-body>a:hover{filter:brightness(1.07);color:#FFF9F2}
.cl-stage-art{margin:0;width:100%;min-width:0;display:flex;justify-content:center}
.cl-hero-svg{
  display:block;width:100%;max-width:548px;height:auto;
  filter:drop-shadow(0 28px 60px rgba(4,1,12,.62));
}
footer{
  margin-top:34px;padding-top:18px;border-top:1px dashed var(--line);
  display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;
  font-size:13.5px;
}
.cl-foot-mark{display:inline-flex;align-items:center;color:var(--gold);opacity:.8;flex:none}
footer a{margin-left:auto;text-decoration:none;font-weight:500;color:var(--muted);opacity:.86}
footer a:hover{text-decoration:underline;color:var(--fg);opacity:1}
@media(max-width:860px){
  main.cl-stage{
    grid-template-columns:1fr;justify-items:center;align-content:start;
    gap:22px;padding-top:18px;
  }
  .cl-stage-art{order:-1}
  .cl-hero-svg{max-width:300px}
  .cl-copy{width:min(460px,100%);max-width:100%}
  #pay{width:100%}
}
@media(max-width:480px){
  .cl-topbar{min-height:56px}
  .brand{font-size:18px}
  .cl-back{padding:7px 11px;font-size:12px}
  .cl-hero-svg{max-width:248px}
  h1{font-size:29px}
  p{font-size:15px}
  footer{margin-top:26px}
}
</style>
<header class="cl-topbar"><a class="brand" href="${landing}"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1.2 14.8 9.2 22.8 12l-8 2.8L12 22.8l-2.8-8L1.2 12l8-2.8Z"/></svg>CouchLobby</a><a class="cl-back" href="${landing}">Back to lobby</a></header>
<main class="cl-stage${privacy?' is-privacy':''}">
<section class="cl-copy">
<div class="cl-eyebrow">${eyebrow}</div>
<h1 id="heading">${title}</h1>
<div class="cl-rule" aria-hidden="true"></div>
${privacy?`<div class="privacy-body"><p>${app} provides Google sign-in for paid purchases on ${app==='LoopBatch'?site:'ArcanaPair, MapYourStars, BulkTechStack and CouchLobby'}. Free tools require no account.</p>
<p>Google receives a sign-in request when you visit the account page. We verify your Google ID token and use a separate identifier for each site to associate orders and restore paid access. We do not store the token, your full email or profile picture. A secure first-party cookie and a masked account label identify your session for up to 30 days. Sign out to end it.</p>
<p>We keep order references, the site-specific account identifier and payment status for access, refunds and accounting. Waffo processes payment separately. We do not send Google credentials to Waffo or use them for ads. Files and chart details stay on your device.</p>
<p>Contact <a href="mailto:qq1411919280@gmail.com">purchase support</a> for access or deletion requests. Records required for accounting or disputes may be retained.</p><a href="/api/pay/account">Back to account</a></div>`:`
<p class="sku-line">${sku?sku.replaceAll('_',' ')+' · $'+(prices[sku]/100).toFixed(2)+' USD before tax':''}</p>
<p id="intro">Sign in to buy or restore your Weekend Party Pass. Free games are open to everyone.</p>
<p id="msg" role="status">Checking your account…</p>
<div class="cl-actions"><div id="google"></div><button id="pay" hidden>Continue to Waffo</button><button id="out" hidden>Sign out</button></div>
<script nonce="${nonce}">
const sku=${JSON.stringify(sku)}, el=id=>document.getElementById(id)
const say=text=>el('msg').textContent=text
function reportFunnel(name){
  try{
    if(!sku||navigator.globalPrivacyControl===true||/^(1|yes)$/i.test(String(navigator.doNotTrack||navigator.msDoNotTrack||window.doNotTrack||'')))return
    if(window.__SHIPSITE_ANALYTICS_CONSENT__===false||window.__shipsiteAnalyticsConsent===false||window.runtimePrivacy?.analytics==='none')return
    const prod=location.origin==='https://${site}'
    const isProbe=navigator.webdriver===true||window.__SHIPSITE_PROBE__===true
    if(!prod&&!isProbe)return
    const props={sku,surface:'account_checkout'}
    if(isProbe)props.probe=1
    void fetch('/api/events',{method:'POST',mode:'same-origin',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',keepalive:true,headers:{'Content-Type':'application/json'},body:JSON.stringify({name,path:'/api/pay/account',props,sid:''})}).catch(()=>{})
  }catch{}
}
async function call(path,data,headers={}){
  const r=await fetch('/api/pay/'+path,{cache:'no-store',headers:{'Content-Type':'application/json',...headers},method:data?'POST':'GET',body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(25000)})
  if(!r.ok)throw Error('request failed')
  return r.json()
}
async function start(){
  const p=await call('plan')
  if(!p.account){
    if(sku)reportFunnel('auth_wall_hit')
    el('heading').textContent=sku?'Sign in to continue':'Sign in with Google'
    say('Loading Google sign-in…')
    const script=document.createElement('script')
    script.src='https://accounts.google.com/gsi/client'
    script.onerror=()=>say('Google could not load. Check your connection and reload.')
    script.onload=()=>{
      google.accounts.id.initialize({client_id:'${client}',nonce:'${challengeHash}',auto_select:false,callback:async ({credential})=>{
        try{await call('login',{credential});if(!(await call('plan')).account)throw Error();location.reload()}
        catch{say('Sign-in failed. Allow cookies and reload to try again.')}
      }})
      google.accounts.id.renderButton(el('google'),{theme:'outline',size:'large',text:'continue_with'})
      say('')
    }
    document.head.append(script)
    return
  }
  el('google').hidden=true
  el('intro').hidden=true
  el('out').hidden=false
  el('out').onclick=async()=>{try{await call('logout',{});location.replace('/api/pay/account')}catch{say('Could not sign out. Please retry.')}}
  const owned=sku!=='csv'&&(p.access||p.grants).includes(sku)
  say('Signed in as '+p.account.label+'. '+(p.credits?'Batches left: '+p.credits:p.grants.length?'Active: '+p.grants.join(', '):'No active purchases.')+(owned?' You already have access. Return to the site.':''))
  if(!sku||owned||!p.products.includes(sku))return
  el('pay').hidden=false
  el('pay').onclick=async()=>{
    el('pay').disabled=true
    try{
      sessionStorage.removeItem('checkout.ref.v1')
      const {redirect,ref}=await call('checkout',{sku,confirmation:p.account.confirmation})
      const target=new URL(redirect)
      if(target.protocol !== 'https:' || target.port || target.username || target.password ||
         !['waffo.ai', 'waffo.com'].some(domain =>
           target.hostname === domain || target.hostname.endsWith('.' + domain)) ||
         !/^[a-f0-9-]{36}$/.test(ref))throw Error()
      if((await call('plan',null,{'X-Checkout-Ref':ref})).receiptStatus!=='pending')throw Error()
      sessionStorage.setItem('checkout.ref.v1',ref)
      reportFunnel('waffo_redirect')
      location.assign(target.href)
    }catch{say('Could not start checkout. Reload to check your account and purchases.')}
  }
}
window.onpageshow=e=>{if(e.persisted)location.reload()}
start().catch(()=>say('Account unavailable. Reload to retry.'))
</script>`}
<footer><span class="cl-foot-mark" aria-hidden="true"><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.2 14.8 9.2 22.8 12l-8 2.8L12 22.8l-2.8-8L1.2 12l8-2.8Z"/></svg></span><a href="/api/pay/privacy">Privacy</a></footer>
</section>
${privacy?'':heroArt}
</main></html>`
}
