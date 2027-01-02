import {
  AI_PACK_WIDGET_COPY,
  HOME_SUBPAGE_LINKS,
  WAVE1B_CLUSTERS,
  WAVE1B_SUBPAGES,
  clusterAlternateEntries,
  type Wave1bCluster,
  type Wave1bLocale,
  type Wave1bSubpage,
} from '../src/content/wave1b-es-pt.ts';
import { analyticsConsent, escapeHtml as esc, safeJsonLd } from './markup.ts';

const siteOrigin = 'https://couchlobby.com';

export function clusterHreflangTags(cluster: Wave1bCluster, xml = false, origin = siteOrigin): string {
  const tag = xml ? 'xhtml:link' : 'link';
  return clusterAlternateEntries(cluster)
    .map(({ hreflang, path }) => `<${tag} rel="alternate" hreflang="${hreflang}" href="${esc(origin + path)}" />`)
    .join('\n');
}

export function ogLocaleMeta(ogLocale: string, alternates: readonly string[] = []): string {
  return [
    `<meta property="og:locale" content="${esc(ogLocale)}" />`,
    ...alternates.map(alt => `<meta property="og:locale:alternate" content="${esc(alt)}" />`),
  ].join('\n');
}

export function renderEnglishClusterLanguageStrip(cluster: Wave1bCluster): string {
  return `<nav class="w1b-en-locales" aria-label="Read this guide in another language" style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:12px 0 18px;padding:8px 12px;border:1px solid var(--line);border-radius:12px;font-size:.86rem;">
    <strong style="color:var(--muted);font-weight:700;">Languages:</strong>
    <a href="${esc(cluster.enPath)}" lang="en" hreflang="en" aria-current="page" style="font-weight:700;text-decoration:none;color:var(--ink);">English</a>
    <span aria-hidden="true" style="color:var(--muted);">&middot;</span>
    <a href="${esc(cluster.esPath)}" lang="es" hreflang="es" style="color:var(--accent);font-weight:700;text-decoration:underline;text-underline-offset:3px;">Español (LATAM)</a>
    <span aria-hidden="true" style="color:var(--muted);">&middot;</span>
    <a href="${esc(cluster.ptPath)}" lang="pt-BR" hreflang="pt-BR" style="color:var(--accent);font-weight:700;text-decoration:underline;text-underline-offset:3px;">Português (Brasil)</a>
  </nav>`;
}

export function renderAiPartyPackWidget(locale: Wave1bLocale, defaultPresetId?: string): string {
  const copy = AI_PACK_WIDGET_COPY[locale];
  const initial = copy.presets.find(p => p.id === defaultPresetId) ?? copy.presets[0];
  const prefix = locale === 'es' ? 'w1bEs' : 'w1bPt';

  const presetButtons = copy.presets
    .map(
      preset =>
        `<button type="button" class="w1b-ai-preset-btn" data-ai-preset="${esc(preset.id)}" data-occasion="${esc(preset.occasion)}" data-vibe="${esc(preset.groupVibe)}" data-jokes="${esc(preset.insideJokes.join(', '))}" data-players="${preset.playerCount}" data-tone="${esc(preset.tone)}">${esc(preset.label)}</button>`
    )
    .join('');

  const toneOptions = copy.tones
    .map(
      tone =>
        `<option value="${esc(tone.value)}"${tone.value === initial.tone ? ' selected' : ''}>${esc(tone.label)}</option>`
    )
    .join('');

  return `<section id="ai-party-pack" class="w1b-ai-widget" aria-labelledby="${prefix}AiHeading"
    data-w1b-ai-widget="1"
    data-locale="${esc(copy.locale)}"
    data-busy="${esc(copy.busyLabel)}"
    data-submit="${esc(copy.submitLabel)}"
    data-copy="${esc(copy.copyLabel)}"
    data-copied="${esc(copy.copiedLabel)}"
    data-reveal="${esc(copy.revealLabel)}"
    data-opt-a="${esc(copy.optionALabel)}"
    data-opt-b="${esc(copy.optionBLabel)}"
    data-defense="${esc(copy.defenseLabel)}"
    data-curveball="${esc(copy.curveballLabel)}"
    data-error="${esc(copy.errorFallback)}">
    <div class="w1b-ai-head">
      <span class="w1b-kicker">${esc(copy.kicker)}</span>
      <h2 id="${prefix}AiHeading">${esc(copy.heading)}</h2>
      <p>${esc(copy.lead)}</p>
    </div>
    <div class="w1b-ai-presets">
      <span class="w1b-ai-presets-label">${esc(copy.presetsLabel)}</span>
      ${presetButtons}
    </div>
    <form class="w1b-ai-form" data-ai-form="1">
      <div class="w1b-ai-field">
        <label for="${prefix}Occasion">${esc(copy.occasionLabel)}</label>
        <input id="${prefix}Occasion" name="occasion" type="text" required maxlength="120" value="${esc(initial.occasion)}" placeholder="${esc(copy.occasionPlaceholder)}" />
      </div>
      <div class="w1b-ai-field">
        <label for="${prefix}Vibe">${esc(copy.vibeLabel)}</label>
        <input id="${prefix}Vibe" name="groupVibe" type="text" maxlength="100" value="${esc(initial.groupVibe)}" placeholder="${esc(copy.vibePlaceholder)}" />
      </div>
      <div class="w1b-ai-field w1b-ai-field-wide">
        <label for="${prefix}Jokes">${esc(copy.jokesLabel)}</label>
        <input id="${prefix}Jokes" name="insideJokes" type="text" maxlength="260" value="${esc(initial.insideJokes.join(', '))}" placeholder="${esc(copy.jokesPlaceholder)}" />
      </div>
      <div class="w1b-ai-field">
        <label for="${prefix}Players">${esc(copy.playersLabel)}</label>
        <input id="${prefix}Players" name="playerCount" type="number" min="2" max="32" value="${initial.playerCount}" />
      </div>
      <div class="w1b-ai-field">
        <label for="${prefix}Tone">${esc(copy.toneLabel)}</label>
        <select id="${prefix}Tone" name="tone">${toneOptions}</select>
      </div>
      <p class="w1b-ai-privacy">${esc(copy.privacyNote)}</p>
      <div class="w1b-ai-submit-row">
        <button type="submit" class="w1b-btn-primary" data-ai-submit="1">${esc(copy.submitLabel)}</button>
        <p class="w1b-ai-status" data-ai-status="1" role="status" aria-live="polite"></p>
      </div>
    </form>
    <div class="w1b-ai-output" data-ai-output="1" hidden>
      <div class="w1b-ai-pack-head">
        <div>
          <h3 data-ai-pack-title="1"></h3>
          <p data-ai-pack-toast="1"></p>
          <p data-ai-pack-pacing="1"></p>
        </div>
        <button type="button" class="w1b-btn-ghost" data-ai-copy="1">${esc(copy.copyLabel)}</button>
      </div>
      <div class="w1b-ai-tabs" role="tablist">
        <button type="button" class="w1b-ai-tab" role="tab" aria-selected="true" data-ai-tab="trivia">${esc(copy.roundTabs.trivia)}</button>
        <button type="button" class="w1b-ai-tab" role="tab" aria-selected="false" data-ai-tab="splitDilemma">${esc(copy.roundTabs.splitDilemma)}</button>
        <button type="button" class="w1b-ai-tab" role="tab" aria-selected="false" data-ai-tab="hotTakeCourt">${esc(copy.roundTabs.hotTakeCourt)}</button>
      </div>
      <div class="w1b-ai-cards" data-ai-cards="1"></div>
    </div>
  </section>`;
}

export function renderHomeSubpageCards(locale: Wave1bLocale): string {
  const block = HOME_SUBPAGE_LINKS[locale];
  const cards = block.items
    .map(
      item => `<a class="w1b-guide-card" href="${esc(item.path)}">
        <span class="w1b-badge">${esc(item.tag)}</span>
        <h3>${esc(item.title)}</h3>
        <p>${esc(item.summary)}</p>
      </a>`
    )
    .join('\n');

  return `<section class="w1b-home-guides" aria-labelledby="w1bHomeGuidesHeading">
    <h2 id="w1bHomeGuidesHeading">${esc(block.heading)}</h2>
    <p class="w1b-home-guides-intro">${esc(block.intro)}</p>
    <div class="w1b-guide-grid">${cards}</div>
  </section>`;
}

export function renderWave1bSubpage(page: Wave1bSubpage): string {
  const cluster = WAVE1B_CLUSTERS.find(c => c.id === page.clusterId)!;
  const canonical = siteOrigin + page.path;
  const ogImage = `${siteOrigin}/stage-art/hero_lounge.webp`;
  const siblings = WAVE1B_SUBPAGES.filter(p => p.locale === page.locale && p.path !== page.path);

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: page.title,
    description: page.description,
    url: canonical,
    inLanguage: page.htmlLang,
    isPartOf: { '@type': 'WebSite', name: 'CouchLobby', url: `${siteOrigin}/` },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'CouchLobby', item: `${siteOrigin}/` },
      { '@type': 'ListItem', position: 2, name: page.homeLabel, item: siteOrigin + page.homePath },
      { '@type': 'ListItem', position: 3, name: page.h1, item: canonical },
    ],
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: page.htmlLang,
    url: canonical,
    mainEntity: page.faq.map(([name, text]) => ({
      '@type': 'Question',
      name,
      acceptedAnswer: { '@type': 'Answer', text },
    })),
  };

  const comparisonHtml = page.comparison
    ? `<section class="w1b-section" aria-labelledby="w1bCompareHeading">
        <div class="w1b-wrap">
          <h2 id="w1bCompareHeading">${esc(page.comparison.caption)}</h2>
          <div class="w1b-table-wrap">
            <table class="w1b-table">
              <caption>${esc(page.comparison.caption)}</caption>
              <thead>
                <tr>
                  <th scope="col">${page.locale === 'es' ? 'Criterio' : 'Critério'}</th>
                  <th scope="col">${esc(page.comparison.colA)}</th>
                  <th scope="col">${esc(page.comparison.colB)}</th>
                </tr>
              </thead>
              <tbody>
                ${page.comparison.rows
                  .map(
                    row => `<tr>
                  <th scope="row">${esc(row.group)}</th>
                  <td>${esc(row.a)}</td>
                  <td>${esc(row.b)}</td>
                </tr>`
                  )
                  .join('\n')}
              </tbody>
            </table>
          </div>
          <p class="w1b-section-lead" style="margin-top:16px;">${esc(page.comparison.note)}</p>
        </div>
      </section>`
    : '';

  const playbooksHtml = page.playbooks
    .map(
      card => `<article class="w1b-card">
        <span class="w1b-badge">${esc(card.badge)}</span>
        <h3>${esc(card.title)}</h3>
        <p>${esc(card.summary)}</p>
        <ul>${card.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ul>
      </article>`
    )
    .join('\n');

  const gamesHtml = page.games
    .map(
      game => `<article class="w1b-card">
        <h3>${esc(game.name)}</h3>
        <div class="w1b-meta">${esc(game.players)} &middot; ${esc(game.duration)}</div>
        <p>${esc(game.pitch)}</p>
        <div class="w1b-card-links">
          <a href="/${esc(game.slug)}">${esc(page.gamePlayLabel)} &rarr;</a>
          <a href="/${esc(game.slug)}/rules">${esc(page.gameRulesLabel)}</a>
        </div>
      </article>`
    )
    .join('\n');

  const siblingsHtml = [
    ...siblings.map(
      sib => `<a class="w1b-guide-card" href="${esc(sib.path)}">
        <span class="w1b-badge">${esc(sib.kicker)}</span>
        <h3>${esc(sib.title)}</h3>
        <p>${esc(sib.description)}</p>
      </a>`
    ),
    `<a class="w1b-guide-card" href="${esc(page.homePath)}">
      <span class="w1b-badge">CouchLobby</span>
      <h3>${esc(page.homeLabel)}</h3>
      <p>${page.locale === 'es' ? 'Explora los 100 juegos gratis, modo TV y el generador de rondas en español.' : 'Veja todos os 100 jogos grátis, modo TV e o gerador de rodadas em português.'}</p>
    </a>`,
  ].join('\n');

  const navAiLabel = page.locale === 'es' ? 'Paquete IA' : 'Pacote IA';
  const navGamesLabel = page.locale === 'es' ? 'Juegos' : 'Jogos';
  const navFaqLabel = 'FAQ';
  const langBarLabel = page.locale === 'es' ? 'Idioma de esta guía' : 'Idioma deste guia';

  return `<!doctype html>
<html lang="${esc(page.htmlLang)}">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${esc(page.title)}</title>
<meta name="description" content="${esc(page.description)}" />
<link rel="canonical" href="${esc(canonical)}" />
${clusterHreflangTags(cluster, false, siteOrigin)}
<meta property="og:type" content="website" />
${ogLocaleMeta(page.ogLocale, page.ogAlternates)}
<meta property="og:title" content="${esc(page.title)}" />
<meta property="og:description" content="${esc(page.description)}" />
<meta property="og:url" content="${esc(canonical)}" />
<meta property="og:image" content="${esc(ogImage)}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${esc(page.title)}" />
<meta name="twitter:description" content="${esc(page.description)}" />
<meta name="twitter:image" content="${esc(ogImage)}" />
<link rel="icon" href="/icons/ic_17_star.webp" />
<link rel="stylesheet" href="/css/fonts.css?v=15" />
<link rel="stylesheet" href="/css/wave1b-i18n.css?v=1" />
<script defer src="/js/localized-ai-pack.js?v=1"></script>
${analyticsConsent}
<script type="application/ld+json">${safeJsonLd(webPageSchema)}</script>
<script type="application/ld+json">${safeJsonLd(breadcrumbSchema)}</script>
<script type="application/ld+json">${safeJsonLd(faqSchema)}</script>
</head>
<body class="w1b-page">
<header class="w1b-wrap w1b-header">
  <a class="w1b-brand" href="${esc(page.homePath)}"><img src="/icons/ic_17_star.webp" width="36" height="36" alt="" />CouchLobby</a>
  <nav class="w1b-nav" aria-label="${esc(page.homeLabel)}">
    <a href="${esc(page.homePath)}">${esc(page.homeLabel)}</a>
    <a href="#ai-party-pack">${esc(navAiLabel)}</a>
    <a href="#games">${esc(navGamesLabel)}</a>
    <a href="#pass">${esc(page.pricingLabel)}</a>
    <a href="#faq">${esc(navFaqLabel)}</a>
  </nav>
  <nav class="w1b-lang-bar" aria-label="${esc(langBarLabel)}">
    <a href="${esc(cluster.enPath)}" lang="en" hreflang="en">${esc(page.enSwitchLabel)}</a>
    <a href="${esc(cluster.esPath)}" lang="es" hreflang="es"${page.locale === 'es' ? ' aria-current="page"' : ''}>Español</a>
    <a href="${esc(cluster.ptPath)}" lang="pt-BR" hreflang="pt-BR"${page.locale === 'pt-BR' ? ' aria-current="page"' : ''}>Português (BR)</a>
  </nav>
</header>
<main>
  <section class="w1b-hero">
    <div class="w1b-wrap">
      <span class="w1b-kicker">${esc(page.kicker)}</span>
      <h1>${esc(page.h1)}</h1>
      <p class="w1b-lead">${esc(page.lead)}</p>
      <p class="w1b-pill">${esc(page.freePill)}</p>
      <div class="w1b-actions">
        <form method="post" action="${esc(page.path)}">
          <button class="w1b-btn-primary" type="submit">${esc(page.primaryCta)}</button>
        </form>
        <a class="w1b-btn-ghost" href="#ai-party-pack">${esc(page.secondaryCta)}</a>
      </div>
      <p class="w1b-lang-note">${esc(page.languageNote)}</p>
    </div>
  </section>

  ${comparisonHtml}

  <section class="w1b-section" aria-labelledby="w1bPlaybooksHeading">
    <div class="w1b-wrap">
      <h2 id="w1bPlaybooksHeading">${esc(page.playbooksHeading)}</h2>
      <div class="w1b-grid">${playbooksHtml}</div>
    </div>
  </section>

  <section id="games" class="w1b-section" aria-labelledby="w1bGamesHeading">
    <div class="w1b-wrap">
      <h2 id="w1bGamesHeading">${esc(page.gamesHeading)}</h2>
      <p class="w1b-section-lead">${esc(page.gamesLead)}</p>
      <div class="w1b-grid">${gamesHtml}</div>
    </div>
  </section>

  <section class="w1b-section">
    <div class="w1b-wrap">
      ${renderAiPartyPackWidget(page.locale, page.aiPresetId)}
    </div>
  </section>

  <section id="pass" class="w1b-section" aria-labelledby="w1bPassHeading">
    <div class="w1b-wrap">
      <div class="w1b-pass-box">
        <span class="w1b-kicker">${esc(page.passKicker)}</span>
        <h2 id="w1bPassHeading">${esc(page.passHeading)}</h2>
        <p class="w1b-lead">${esc(page.passOffer)}</p>
        <ul>${page.passBullets.map(item => `<li>${esc(item)}</li>`).join('')}</ul>
        <div class="w1b-actions">
          <a class="w1b-btn-primary" href="/?pass=weekend">${esc(page.passCta)}</a>
          <a class="w1b-btn-ghost" href="/pricing">${esc(page.passPricingLink)}</a>
        </div>
      </div>
    </div>
  </section>

  <section id="faq" class="w1b-section w1b-faq" aria-labelledby="w1bFaqHeading">
    <div class="w1b-wrap">
      <h2 id="w1bFaqHeading">${esc(page.faqHeading)}</h2>
      ${page.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}
    </div>
  </section>

  <section class="w1b-section" aria-labelledby="w1bSiblingsHeading">
    <div class="w1b-wrap">
      <h2 id="w1bSiblingsHeading">${esc(page.siblingsHeading)}</h2>
      <div class="w1b-guide-grid">${siblingsHtml}</div>
      ${page.disclosure ? `<p class="w1b-disclosure">${esc(page.disclosure)}</p>` : ''}
    </div>
  </section>
</main>
<footer class="w1b-wrap w1b-footer">
  <div class="w1b-footer-links">
    <a href="${esc(page.homePath)}">${esc(page.homeLabel)}</a>
    <a href="/">CouchLobby (${esc(page.enSwitchLabel)})</a>
    <a href="/pricing">${esc(page.pricingLabel)}</a>
    <a href="/privacy">${esc(page.privacyLabel)}</a>
    <a href="/terms">${esc(page.termsLabel)}</a>
  </div>
  <span>CouchLobby &middot; 100 Free Original Browser Party Games</span>
</footer>
</body>
</html>`;
}
