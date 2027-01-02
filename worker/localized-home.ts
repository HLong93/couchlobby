import { homeCopy } from '../src/content/home-locales.ts';
import { analyticsConsent, escapeHtml as esc, safeJsonLd } from './markup.ts';
import { ogLocaleMeta, renderAiPartyPackWidget, renderHomeSubpageCards } from './wave1b-pages.ts';

export const siteOrigin = 'https://couchlobby.com';
// The home equivalence group (6 pages, with pt-BR + pt regional/language hreflang signals pointing to /pt/).
export const homes = [
  { lang: 'en', path: '/', name: 'English', label: 'Language', close: 'Close' },
  { lang: 'es', path: '/es/', name: 'Español', label: 'Idioma', close: 'Cerrar' },
  { lang: 'de', path: '/de/', name: 'Deutsch', label: 'Sprache', close: 'Schließen' },
  { lang: 'fr', path: '/fr/', name: 'Français', label: 'Langue', close: 'Fermer' },
  { lang: 'ja', path: '/ja/', name: '日本語', label: '言語', close: '閉じる' },
  { lang: 'pt', path: '/pt/', name: 'Português', label: 'Idioma', close: 'Fechar' },
] as const;
export type HomeLanguage = typeof homes[number]['lang'];

export const HOME_ALTERNATE_ENTRIES = [
  { hreflang: 'en', path: '/' },
  { hreflang: 'es', path: '/es/' },
  { hreflang: 'de', path: '/de/' },
  { hreflang: 'fr', path: '/fr/' },
  { hreflang: 'ja', path: '/ja/' },
  { hreflang: 'pt-BR', path: '/pt/' },
  { hreflang: 'pt', path: '/pt/' },
  { hreflang: 'x-default', path: '/' },
] as const;

export function homeAlternates(xml = false, origin = siteOrigin): string {
  const tag = xml ? 'xhtml:link' : 'link';
  return HOME_ALTERNATE_ENTRIES.map(({ hreflang, path }) =>
    `<${tag} rel="alternate" hreflang="${hreflang}" href="${esc(origin + path)}" />`
  ).join('\n');
}

const localeAssets = `<link rel="stylesheet" href="/css/home-languages.css?v=1">
<script defer src="/js/home-languages.js?v=2"></script>`;

function switcher(lang: HomeLanguage): string {
  const current = homes.find(home => home.lang === lang)!;
  return `<nav class="cl-languages" aria-label="${current.label}" data-close="${current.close}">
    <details>
      <summary>${current.label}: ${current.name} <span aria-hidden="true">⌃</span></summary>
      <ul>${homes.map(home => `<li><a lang="${home.lang}" hreflang="${home.lang}" referrerpolicy="origin" href="${home.path}"${home.lang === lang ? ' aria-current="page"' : ''}>${home.name}</a></li>`).join('')}</ul>
    </details>
  </nav>`;
}

// The English shell also serves games, room invites and payment returns.
// Only decorate the lobby, outside the regions re-rendered by lobby.js.
export function withHomeLanguages(html: string): string {
  const homeOg = ogLocaleMeta('en_US', ['es_419', 'pt_BR', 'de_DE', 'fr_FR', 'ja_JP']);
  return html.replace('</head>', `${homeAlternates()}\n${homeOg}\n${localeAssets}\n</head>`)
    .replace('<body>', '<body>\n<div id="clLocaleHint"></div>')
    .replace('</body>', `<div class="cl-lobby-languages">${switcher('en')}</div>\n</body>`);
}

const featureIcons = ['ic_30_podium', 'ic_16_connect', 'ic_11_buzzer', 'ic_01_mask'];

export function localizedHome(lang: keyof typeof homeCopy): string {
  const copy = homeCopy[lang];
  const canonical = siteOrigin + homes.find(home => home.lang === lang)!.path;
  const faq = {
    '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: copy.locale,
    mainEntity: copy.faq.map(([name, text]) => ({
      '@type': 'Question', name, acceptedAnswer: { '@type': 'Answer', text },
    })),
  };
  const [features, instructions, pricing, questions] = copy.h2.map(esc);
  const [lobby, onePhone, daily] = copy.games.map(esc);
  const english = `<small>${esc(copy.englishHint)}</small>`;
  const isEs = lang === 'es';
  const ogLocale = isEs
    ? ogLocaleMeta('es_419', ['es_ES', 'en_US', 'pt_BR'])
    : ogLocaleMeta('de_DE', ['en_US']);
  const wave1bAssets = isEs
    ? `<link rel="stylesheet" href="/css/wave1b-i18n.css?v=1">\n<script defer src="/js/localized-ai-pack.js?v=1"></script>`
    : '';
  const esAiCta = isEs ? `\n        <a href="#ai-party-pack">Probar generador de rondas en español</a>` : '';
  const esWave1bSections = isEs
    ? `\n    ${renderHomeSubpageCards('es')}\n    ${renderAiPartyPackWidget('es', 'fiesta-casa')}`
    : '';
  return `<!doctype html>
<html lang="${lang}" data-theme="plum">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(copy.title)}</title>
<meta name="description" content="${esc(copy.metaDescription)}">
<link rel="canonical" href="${canonical}" />
${homeAlternates()}
<meta property="og:type" content="website">
${ogLocale}
<meta property="og:title" content="${esc(copy.title)}">
<meta property="og:description" content="${esc(copy.metaDescription)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${siteOrigin}/stage-art/hero_lounge.webp">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(copy.title)}">
<meta name="twitter:description" content="${esc(copy.metaDescription)}">
<meta name="twitter:image" content="${siteOrigin}/stage-art/hero_lounge.webp">
<link rel="icon" href="/icons/ic_17_star.webp">
<link rel="preload" as="image" href="/stage-art/hero_lounge.webp" fetchpriority="high">
<link rel="stylesheet" href="/css/fonts.css?v=15">
<link rel="stylesheet" href="/css/design-system.css?v=18">
<link rel="stylesheet" href="/css/localized-home.css?v=1">
${wave1bAssets}
${localeAssets}
${analyticsConsent}
<script type="application/ld+json">${safeJsonLd(faq)}</script>
</head>
<body class="cl-local-home">
<div id="clLocaleHint"></div>
<header class="local-wrap local-header">
  <a id="localBrand" href="/" hreflang="en"><img src="/icons/ic_17_star.webp" width="38" height="38" alt="">CouchLobby</a>
  <nav><a href="#steps">${instructions}</a><a href="#pass">Weekend Party Pass</a><a href="#faq">${questions}</a></nav>
</header>
<main>
  <section class="local-hero">
    <div class="local-wrap">
      <h1>${esc(copy.h1)}</h1>
      <p>${esc(copy.subhead)}</p>
      <div class="local-actions">
        <a class="local-cta" href="/?tab=room" hreflang="en">${esc(copy.primary)} ${english}</a>
        <a href="/collections/tv-couch-party-games" hreflang="en">${esc(copy.secondary)} ${english}</a>${esAiCta}
      </div>
    </div>
  </section>
  <div class="local-wrap">
    <ul class="local-badges">${copy.badges.map(text => `<li>${esc(text)}</li>`).join('')}</ul>
    <section class="local-features">
      <h2>${features}</h2>
      <div>${copy.features.map(([heading, text], i) => `<article>
        <img src="/icons/${featureIcons[i]}.webp" alt="" width="60" height="60" loading="lazy">
        <div><h3>${esc(heading)}</h3><p>${esc(text)}</p></div>
      </article>`).join('')}</div>
    </section>
    <div class="local-setup">
      <section id="steps">
        <h2>${instructions}</h2>
        <ol>${copy.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol>
        <a href="/flash-buzzer" hreflang="en">Flash Buzzer ${english}</a>
      </section>
      <section id="pass">
        <h2>${pricing}</h2>
        <h3>${esc(copy.checkout.heading)}</h3>
        <p>${esc(copy.checkout.offer)}</p>
        <p>${esc(copy.checkout.trust)}</p>
        <a class="local-cta" href="/?pass=weekend" hreflang="en">${esc(copy.checkout.cta)} ${english}</a>
      </section>
    </div>${esWave1bSections}
    <section id="faq">
      <h2>${questions}</h2>
      ${faq.mainEntity.map(({ name, acceptedAnswer }) => `<article><h3>${esc(name)}</h3><p>${esc(acceptedAnswer.text)}</p></article>`).join('\n')}
    </section>
    <nav class="local-browse" aria-label="${esc(copy.browse)}">
      <strong>${esc(copy.browse)} ${english}</strong>
      <a href="/" hreflang="en">${lobby}</a>
      <a href="/collections/one-phone-pass-and-play" hreflang="en">${onePhone}</a>
      <a href="/collections/free-daily-puzzles" hreflang="en">${daily}</a>
    </nav>
    <div id="localAnalytics" data-label="${esc(copy.analytics.label)}" data-settings="${esc(copy.analytics.settings)}"
      data-prompt="${esc(copy.analytics.prompt)}" data-allow="${esc(copy.analytics.allow)}" data-decline="${esc(copy.analytics.decline)}"></div>
  </div>
</main>
<footer class="local-wrap local-footer">
  <div><a href="/privacy" hreflang="en">${esc(copy.privacy)}</a>
    <a href="/terms" hreflang="en">${esc(copy.terms)}</a> ${english}</div>
  ${switcher(lang)}
</footer>
</body>
</html>`;
}
