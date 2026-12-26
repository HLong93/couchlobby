// Cloudflare Worker entry point for CouchLobby Live Rooms, SSR Guides, SEO endpoints, and SPA fallback.
// Zero external npm dependencies. Zero CDN calls.

import { PartyRoomDO, pickNewRoomCode, validateRoomRoute } from "./room-relay.ts";
import { GAMES_REGISTRY, getGameBySlug } from "../src/data/games-registry.ts";
import guidesData from "../src/content/guides-data.ts";

export { PartyRoomDO };

interface GuideSection {
  heading: string;
  body: string;
}

interface GuideEntry {
  slug: string;
  url: string;
  title: string;
  seoKeyword?: string;
  metaDescription: string;
  intro: string;
  recommendedGameSlugs?: string[];
  sections?: GuideSection[];
  approxWords?: number;
}

interface WorkerEnv {
  PARTY_ROOM: {
    idFromName(name: string): unknown;
    get(id: unknown): { fetch(request: Request): Promise<Response> };
  };
  ASSETS?: {
    fetch(request: Request): Promise<Response>;
  };
  ENVIRONMENT?: string;
}

const GUIDES: GuideEntry[] = Array.isArray((guidesData as { guides?: GuideEntry[] }).guides)
  ? (guidesData as { guides: GuideEntry[] }).guides
  : [];

function escapeHtml(raw: unknown): string {
  return String(raw ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function escapeXml(raw: unknown): string {
  return escapeHtml(raw);
}

function renderSectionBody(body: string): string {
  const escaped = escapeHtml(body);
  return escaped.replace(/\[\/([a-z0-9-]+)\]\(\/([a-z0-9-]+)\)/g, (_, label: string, slug: string) => {
    return `<a class="cl-inline-link" href="/?play=${encodeURIComponent(slug)}">/${escapeHtml(label)}</a>`;
  });
}

function safeJsonLd(obj: unknown): string {
  return JSON.stringify(obj).replace(/<\//g, "<\\/");
}

function guideLayout(title: string, description: string, canonical: string, jsonLd: unknown[], bodyHtml: string): string {
  const ldTags = jsonLd
    .map((item) => `<script type="application/ld+json">${safeJsonLd(item)}</script>`)
    .join("\n");
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}" />
<link rel="canonical" href="${escapeHtml(canonical)}" />
<meta property="og:title" content="${escapeHtml(title)}" />
<meta property="og:description" content="${escapeHtml(description)}" />
<meta property="og:type" content="article" />
<meta property="og:url" content="${escapeHtml(canonical)}" />
${ldTags}
<style>
  :root{--bg:#F6F0E6;--ink:#1D1916;--muted:#5B524A;--card:#FFFBF5;--line:rgba(29,25,22,.12);--accent:#B83B2A;--accent-ink:#FFF9F5;--gold:#B8862B;}
  @media(prefers-color-scheme:dark){:root{--bg:#15111B;--ink:#F6F0E6;--muted:#C2B7C8;--card:#211B2A;--line:rgba(246,240,230,.14);--accent:#E05D4B;--accent-ink:#160F12;--gold:#E8B95B;}}
  *{box-sizing:border-box}
  body{margin:0;background:var(--bg);color:var(--ink);font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;line-height:1.65;}
  .wrap{max-width:860px;margin:0 auto;padding:24px 18px 64px;}
  header{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 0 22px;border-bottom:1px solid var(--line);flex-wrap:wrap;}
  .brand{font-family:Georgia,"Iowan Old Style",serif;font-weight:700;font-size:1.3rem;text-decoration:none;color:var(--ink);display:inline-flex;align-items:center;gap:8px;}
  .brand-star{color:var(--gold);}
  .nav-links{display:flex;gap:14px;align-items:center;flex-wrap:wrap;}
  .nav-links a{color:var(--muted);text-decoration:none;font-size:.92rem;font-weight:600;}
  .nav-links a:hover{color:var(--ink);}
  .cta{display:inline-flex;align-items:center;gap:8px;background:var(--accent);color:var(--accent-ink);text-decoration:none;font-weight:700;padding:10px 18px;border-radius:999px;font-size:.94rem;}
  .cta-sm{padding:7px 14px;font-size:.85rem;}
  h1{font-family:Georgia,"Iowan Old Style",serif;font-size:clamp(1.75rem,3.6vw,2.45rem);line-height:1.18;margin:26px 0 12px;}
  h2{font-family:Georgia,"Iowan Old Style",serif;font-size:1.3rem;margin:28px 0 8px;}
  p{margin:0 0 14px;}
  .lead{font-size:1.08rem;color:var(--muted);margin-bottom:24px;}
  .card-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px;margin:20px 0;}
  .card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:8px;text-decoration:none;color:inherit;}
  .card:hover{border-color:var(--accent);}
  .card-title{font-family:Georgia,"Iowan Old Style",serif;font-weight:700;font-size:1.05rem;line-height:1.25;}
  .card-meta{font-size:.82rem;color:var(--muted);}
  .game-chips{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 24px;}
  .chip{display:inline-flex;align-items:center;gap:6px;background:var(--card);border:1px solid var(--line);border-radius:999px;padding:7px 13px;font-size:.88rem;font-weight:600;color:var(--ink);text-decoration:none;}
  .chip:hover{border-color:var(--accent);}
  .cl-inline-link{color:var(--accent);font-weight:600;text-decoration:underline;text-underline-offset:2px;}
  .cta-box{margin-top:34px;background:var(--card);border:1px solid var(--line);border-radius:20px;padding:24px;display:flex;flex-wrap:wrap;gap:16px;align-items:center;justify-content:space-between;}
  .crumb{font-size:.84rem;color:var(--muted);margin-top:16px;}
  .crumb a{color:var(--muted);text-decoration:none;}
  footer{margin-top:48px;padding-top:18px;border-top:1px solid var(--line);font-size:.84rem;color:var(--muted);display:flex;justify-content:space-between;flex-wrap:wrap;gap:10px;}
</style>
</head>
<body>
<div class="wrap">
  <header>
    <a class="brand" href="/"><span class="brand-star">&#10022;</span>CouchLobby</a>
    <nav class="nav-links">
      <a href="/guides">Party Guides</a>
      <a href="/?tab=daily">Daily Puzzles</a>
      <a class="cta cta-sm" href="/">Open Lobby</a>
    </nav>
  </header>
  ${bodyHtml}
  <footer>
    <span>CouchLobby — 100 Free Original Browser Party Games</span>
    <span>No download &middot; No forced signup &middot; Family-safe PG decks</span>
  </footer>
</div>
</body>
</html>`;
}

function renderGuidesIndex(origin: string): string {
  const canonical = `${origin}/guides`;
  const cards = GUIDES.map((g) => {
    const count = Array.isArray(g.recommendedGameSlugs) ? g.recommendedGameSlugs.length : 0;
    return `<a class="card" href="/guides/${encodeURIComponent(g.slug)}">
      <div class="card-title">${escapeHtml(g.title)}</div>
      <div class="card-meta">${escapeHtml(g.metaDescription)}</div>
      <div class="card-meta" style="margin-top:auto;font-weight:700;">${count} recommended games &rarr;</div>
    </a>`;
  }).join("\n");

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "CouchLobby Party Hosting Guides",
      url: canonical,
      description: "Curated playbooks for browser party nights, remote team icebreakers, family gatherings, and quick two-player duels.",
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: GUIDES.map((g, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: g.title,
        url: `${origin}/guides/${g.slug}`,
      })),
    },
  ];

  const body = `
    <h1>Party Hosting Guides &amp; Playbooks</h1>
    <p class="lead">Sharing one phone, bringing your own phones or meeting on a call? Pick the setup that fits your group and start a free browser game. No downloads needed.</p>
    <section>
      <h2>One phone to pass around</h2>
      <p>Try <a class="cl-inline-link" href="/?play=word-mole">Word Mole</a> with 3–12 players. Choose pass-and-play and set up the players on one phone. No room code is needed.</p>
      <p>Take turns looking at your own secret card. Hide it before passing the phone on. Once everyone has seen a card, give one clue each without saying your word. Who got the odd word out?</p>
      <a class="chip" href="/guides/pass-and-play-phone-games">More games for one phone &rarr;</a>
    </section>
    <section>
      <h2>A phone each, no TV</h2>
      <p>Pick <a class="cl-inline-link" href="/?play=word-mole">Word Mole</a> for 3–12 players if everyone wants to keep their card on their own screen. Each player needs a phone with an internet connection.</p>
      <p>One player creates a room and reads out the four-letter code. Everyone else enters that code in the lobby to join. Once everyone is in, the host starts the round. Check your own card, then take turns giving clues around the table.</p>
      <a class="chip" href="/guides/party-games-without-tv">More games without a TV &rarr;</a>
    </section>
    <section>
      <h2>Playing together on a remote call</h2>
      <p>Try <a class="cl-inline-link" href="/?play=wit-duel">Wit Duel</a> with 3–12 players. Everyone needs a browser on a phone or computer. Use a separate voice or video call to talk; CouchLobby handles the game.</p>
      <p>The host creates a room and posts the room link in the call chat. Everyone else opens the link to join. Once the group is in, the host starts the round. Write a funny answer to the first prompt, then vote for your favorite.</p>
      <a class="chip" href="/guides/games-to-play-on-discord-call">More games for a Discord call &rarr;</a>
    </section>
    <h2>All party hosting guides</h2>
    <div class="card-grid">${cards}</div>
    <div class="cta-box">
      <div>
        <strong style="font-size:1.05rem;">Ready to kick off tonight&rsquo;s lineup?</strong>
        <div class="card-meta">Choose a game to share on one device or invite friends to a room.</div>
      </div>
      <a class="cta" href="/">Launch CouchLobby &rarr;</a>
    </div>`;

  return guideLayout(
    "Party Game Hosting Guides — CouchLobby",
    "15 free party game hosting guides covering browser game nights, video calls, classrooms, and family gatherings.",
    canonical,
    jsonLd,
    body
  );
}

function renderGuideDetail(origin: string, guide: GuideEntry): string {
  const canonical = `${origin}/guides/${guide.slug}`;
  const gameChips = (guide.recommendedGameSlugs ?? [])
    .map((slug) => {
      const def = getGameBySlug(slug);
      const label = def ? def.name : slug.replace(/-/g, " ");
      return `<a class="chip" href="/?play=${encodeURIComponent(slug)}">${escapeHtml(label)} &rarr;</a>`;
    })
    .join("\n");

  const sectionsHtml = (guide.sections ?? [])
    .map(
      (s) => `<section><h2>${escapeHtml(s.heading)}</h2><p>${renderSectionBody(s.body)}</p></section>`
    )
    .join("\n");

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: guide.title,
      description: guide.metaDescription,
      mainEntityOfPage: canonical,
      publisher: { "@type": "Organization", name: "CouchLobby", url: origin },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "CouchLobby", item: `${origin}/` },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${origin}/guides` },
        { "@type": "ListItem", position: 3, name: guide.title, item: canonical },
      ],
    },
  ];

  const firstSlug = guide.recommendedGameSlugs?.[0] ?? "";
  const launchHref = firstSlug ? `/?play=${encodeURIComponent(firstSlug)}` : "/";

  const body = `
    <div class="crumb"><a href="/">CouchLobby</a> &rsaquo; <a href="/guides">Guides</a> &rsaquo; ${escapeHtml(guide.title)}</div>
    <h1>${escapeHtml(guide.title)}</h1>
    <p class="lead">${escapeHtml(guide.intro)}</p>
    ${gameChips ? `<div><strong style="font-size:.86rem;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);">Play these picks right now</strong><div class="game-chips">${gameChips}</div></div>` : ""}
    ${sectionsHtml}
    <div class="cta-box">
      <div>
        <strong style="font-size:1.05rem;">Host this lineup in 10 seconds</strong>
        <div class="card-meta">Zero downloads, no accounts, live room sync across phones and TV screens.</div>
      </div>
      <a class="cta" href="${launchHref}">Play in CouchLobby &rarr;</a>
    </div>`;

  return guideLayout(
    `${guide.title} | CouchLobby`,
    guide.metaDescription,
    canonical,
    jsonLd,
    body
  );
}

function renderRobots(origin: string): string {
  return [
    "User-agent: *",
    "Allow: /",
    "Disallow: /*?room=",
    "Disallow: /*?play=",
    "Disallow: /*?tab=",
    "Disallow: /*?solo=",
    "Disallow: /api/",
    "",
    `Sitemap: ${origin}/sitemap.xml`,
    "",
  ].join("\n");
}

function renderSitemap(origin: string): string {
  const today = new Date().toISOString().slice(0, 10);
  const urls: Array<{ loc: string; priority: string; freq: string }> = [
    { loc: `${origin}/`, priority: "1.0", freq: "weekly" },
    { loc: `${origin}/guides`, priority: "0.8", freq: "weekly" },
  ];
  for (const g of GUIDES) {
    urls.push({ loc: `${origin}/guides/${encodeURIComponent(g.slug)}`, priority: "0.7", freq: "monthly" });
  }
  for (const game of GAMES_REGISTRY) {
    urls.push({
      loc: `${origin}/${encodeURIComponent(game.slug)}`,
      priority: game.batch === "P0" ? "0.9" : "0.7",
      freq: "weekly",
    });
  }
  const items = urls
    .map(
      (u) =>
        `  <url>\n    <loc>${escapeXml(u.loc)}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${u.freq}</changefreq>\n    <priority>${u.priority}</priority>\n  </url>`
    )
    .join("\n");
  return `<?xml version="1.0" encoding="utf-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>\n`;
}

function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "x-couchlobby-version": "12.0.0",
    },
  });
}

function htmlResponse(html: string, status = 200): Response {
  return new Response(html, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=300",
      "x-couchlobby-version": "12.0.0",
    },
  });
}

export default {
  async fetch(request: Request, env: WorkerEnv): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname.replace(/\/+$/, "") || "/";
    const origin = url.origin;

    if (pathname === "/api/health") {
      return jsonResponse({
        ok: true,
        service: "couchlobby",
        version: "12.0.0",
        games: GAMES_REGISTRY.length,
        guides: GUIDES.length,
        environment: env.ENVIRONMENT ?? "production",
        ts: Date.now(),
      });
    }

    if (pathname === "/api/room/create" && (request.method === "POST" || request.method === "GET")) {
      const roomCode = pickNewRoomCode();
      const wsProto = url.protocol === "https:" ? "wss:" : "ws:";
      return jsonResponse({
        ok: true,
        roomCode,
        joinUrl: `${origin}/?join=${roomCode}`,
        tvUrl: `${origin}/?tv=${roomCode}`,
        audienceUrl: `${origin}/?join=${roomCode}&role=audience`,
        wsUrl: `${wsProto}//${url.host}/api/room/${roomCode}/ws`,
      });
    }

    const roomWsMatch = /^\/api\/room\/([A-Za-z0-9]{4})\/ws$/i.exec(pathname);
    if (roomWsMatch) {
      const code = roomWsMatch[1].toUpperCase();
      if (!validateRoomRoute(code)) {
        return jsonResponse({ ok: false, error: "Invalid room code." }, 400);
      }
      if ((request.headers.get("Upgrade") ?? "").toLowerCase() !== "websocket") {
        return new Response("Expected WebSocket upgrade.", { status: 426 });
      }
      const doUrl = new URL(request.url);
      doUrl.searchParams.set("code", code);
      const stub = env.PARTY_ROOM.get(env.PARTY_ROOM.idFromName(code));
      return stub.fetch(new Request(doUrl.toString(), request));
    }

    const roomInfoMatch = /^\/api\/room\/([A-Za-z0-9]{4})\/info$/i.exec(pathname);
    if (roomInfoMatch) {
      const code = roomInfoMatch[1].toUpperCase();
      if (!validateRoomRoute(code)) {
        return jsonResponse({ ok: false, error: "Invalid room code." }, 400);
      }
      const stub = env.PARTY_ROOM.get(env.PARTY_ROOM.idFromName(code));
      return stub.fetch(new Request(`${origin}/info?code=${code}`, { method: "GET" }));
    }

    if (pathname === "/robots.txt") {
      return new Response(renderRobots(origin), {
        status: 200,
        headers: { "content-type": "text/plain; charset=utf-8" },
      });
    }

    if (pathname === "/sitemap.xml") {
      return new Response(renderSitemap(origin), {
        status: 200,
        headers: { "content-type": "application/xml; charset=utf-8" },
      });
    }

    if (pathname === "/guides") {
      return htmlResponse(renderGuidesIndex(origin));
    }

    const guideMatch = /^\/guides\/([a-z0-9-]+)$/i.exec(pathname);
    if (guideMatch) {
      const guide = GUIDES.find((g) => g.slug === guideMatch[1].toLowerCase());
      if (!guide) {
        return htmlResponse(
          guideLayout(
            "Guide Not Found — CouchLobby",
            "That guide could not be found.",
            `${origin}${pathname}`,
            [],
            `<h1>Guide not found</h1><p class="lead">Head back to the guide library or jump into a room.</p><p><a class="cta" href="/guides">Browse All Guides</a></p>`
          ),
          404
        );
      }
      return htmlResponse(renderGuideDetail(origin, guide));
    }

    // Static assets & SPA app fallback (/, /tv, /join/:code, game routes)
    if (env.ASSETS) {
      const slugCandidate = pathname.slice(1) === "quiz-showdown" ? "relay-trivia" : pathname.slice(1);
      const isAppRoute =
        pathname === "/" ||
        pathname === "/tv" ||
        /^\/join\/[A-Za-z0-9]{4}$/i.test(pathname) ||
        Boolean(getGameBySlug(slugCandidate));

      if (!isAppRoute) {
        const assetResp = await env.ASSETS.fetch(request);
        if (assetResp.status !== 404) return assetResp;
      }

      const appReq = new Request(new URL("/index.html", origin).toString(), { method: "GET" });
      const appResp = await env.ASSETS.fetch(appReq);
      if (appResp.ok) return appResp;

      const indexResp = await env.ASSETS.fetch(new Request(new URL("/", origin).toString(), { method: "GET" }));
      if (indexResp.ok) return indexResp;
    }

    return htmlResponse(
      guideLayout(
        "CouchLobby — 100 Free Browser Party Games",
        "Zero-download party games with live multi-device room sync, TV mode, audience voting, and daily brain puzzles.",
        `${origin}${pathname}`,
        [],
        `<h1>CouchLobby Live Worker</h1><p class="lead">WebSocket room relay, SEO sitemap, and SSR guides are active. Attach the <code>ASSETS</code> binding to serve <code>play-100.html</code> at this origin.</p><p><a class="cta" href="/guides">Browse Party Guides</a></p>`
      ),
      200
    );
  },
};
