import { landings, type LandingLanguage } from '../src/content/lobby-landings.ts'
import { escapeHtml as esc, safeJsonLd } from './html.ts'
import { homeAlternates, homes, siteOrigin, type HomeLanguage } from './localized-home.ts'
import { ogLocaleMeta, renderAiPartyPackWidget, renderHomeSubpageCards } from './wave1b-pages.ts'

// The same six-language home cluster is emitted on the English lobby and every translated landing.
export function landingHead(origin = siteOrigin): string {
  return [
    homeAlternates(false, origin),
    '<link rel="stylesheet" href="/css/lobby-languages.css?v=1">',
    '<script defer src="/js/lobby-languages.js?v=1"></script>',
  ].join('\n')
}

export function languageBar(current: { lang: HomeLanguage; label: string }): string {
  const links = homes.map(({ lang, path, name }) =>
    `<a href="${path}" lang="${lang}" hreflang="${lang}" referrerpolicy="origin"${current.lang === lang ? ' aria-current="page"' : ''}>${name}</a>`
  ).join('')
  return `<details class="cl-languages" open>
    <summary aria-label="${current.label}"><span>${current.label}</span></summary>
    <nav aria-label="${current.label}">${links}</nav>
  </details>`
}

export function renderLanding(origin: string, language: LandingLanguage): string {
  const { lang, path } = language
  const copy = landings[lang]
  const canonicalOrigin = siteOrigin
  const canonical = esc(canonicalOrigin + path)
  const isPt = lang === 'pt'
  const htmlLang = isPt ? 'pt-BR' : lang
  const ogLocale = isPt
    ? ogLocaleMeta('pt_BR', ['en_US', 'es_419'])
    : lang === 'fr'
      ? ogLocaleMeta('fr_FR', ['en_US'])
      : ogLocaleMeta('ja_JP', ['en_US'])
  const ptWave1bAssets = isPt
    ? '\n<link rel="stylesheet" href="/css/wave1b-i18n.css?v=1">\n<script defer src="/js/localized-ai-pack.js?v=1"></script>'
    : ''
  const ptAiCta = isPt ? `\n        <a href="/pt/#ai-party-pack">Gerar pacote em português com IA</a>` : ''
  const ptWave1bSections = isPt
    ? `\n    ${renderHomeSubpageCards('pt-BR')}\n    ${renderAiPartyPackWidget('pt-BR', 'festa-sala')}`
    : ''
  const faq = {
    '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: htmlLang,
    mainEntity: copy.faq.map(([name, text]) => ({
      '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text },
    })),
  }
  return `<!doctype html>
<html lang="${htmlLang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(copy.title)}</title>
<meta name="description" content="${esc(copy.description)}">
<link rel="canonical" href="${canonical}" />
<meta property="og:type" content="website">
${ogLocale}
<meta property="og:title" content="${esc(copy.title)}">
<meta property="og:description" content="${esc(copy.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${esc(canonicalOrigin)}/stage-art/hero_lounge.webp">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/stage-art/av_owl.webp">
<link rel="preload" as="image" href="/stage-art/hero_lounge.webp">
<link rel="stylesheet" href="/css/fonts.css?v=15">
<link rel="stylesheet" href="/css/lobby-landing.css?v=1">${ptWave1bAssets}
${landingHead(canonicalOrigin)}
<script type="application/ld+json">${safeJsonLd(faq)}</script>
</head>
<body>
<header class="wrap">
  <a class="brand" href="/"><img alt="" src="/stage-art/av_owl.webp" width="40" height="40">CouchLobby</a>
  ${languageBar(language)}
</header>
<main>
  <section class="hero">
    <div class="wrap">
      <p class="free">${esc(copy.free)}</p>
      <h1>${esc(copy.h1)}</h1>
      <p class="intro">${esc(copy.intro)}</p>
      <div class="actions">
        <a class="cta" href="/" id="open-room" data-busy="${esc(copy.busy)}" data-error="${esc(copy.error)}">${esc(copy.host)}</a>
        <a href="${esc(copy.collection)}">${esc(copy.browse)}</a>${ptAiCta}
      </div>
      <p id="room-status" role="status"></p>
      <p class="hint">${esc(copy.hint)}</p>
    </div>
  </section>
  <div class="wrap">
    <section>
      <h2>${esc(copy.how)}</h2>
      <ol>${copy.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol>
    </section>
    <section>
      <h2>${esc(copy.picks)}</h2>
      <div class="picks">${copy.games.map(game => `<article>
        <h3><a href="/${esc(game.slug)}">${esc(game.title)}</a></h3>
        <p>${esc(game.text)}</p>
      </article>`).join('')}</div>
    </section>${ptWave1bSections}
    <section class="pass">
      <div><h2>${esc(copy.passHeading)}</h2><p>${esc(copy.offer)}</p></div>
      <a href="/pricing">${esc(copy.passLink)}</a>
    </section>
    <section class="faq">
      <h2>${esc(copy.questions)}</h2>
      ${copy.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </section>
  </div>
</main>
<footer class="wrap">
  <a href="/">CouchLobby</a>
  <a href="/privacy">${esc(copy.privacy)}</a>
  <a href="/terms">${esc(copy.terms)}</a>
</footer>
</body>
</html>`
}
