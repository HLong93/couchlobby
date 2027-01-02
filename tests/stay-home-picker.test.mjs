// node --experimental-strip-types --test tests/stay-home-picker.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parse } from 'parse5';
import { GAMES_REGISTRY } from '../src/data/games-registry.ts';
import {
  CROWD_SUBRANGES,
  GROUP_BUCKETS,
  SETUP_MODES,
  buildStayHomePlan,
  sanitizeCatalog,
  sanitizePreviewJoke,
} from '../public/js/stay-home-picker-engine.js';
import { stayHomePickerPath } from '../worker/stay-home-picker.ts';
import { load, origin } from '../scripts/local-worker.mjs';

const catalog = sanitizeCatalog(GAMES_REGISTRY);
const registryBySlug = new Map(GAMES_REGISTRY.map((g) => [g.slug, g]));

function* elements(node) {
  if (node.tagName) yield node;
  for (const child of node.childNodes || []) yield* elements(child);
}
const attr = (node, name) => node.attrs.find((a) => a.name === name)?.value;
const text = (node) => node.value ?? (node.childNodes || []).map(text).join('');
const clean = (node) => text(node).replace(/\s+/g, ' ').trim();

test('picker engine returns verified registry games for every headcount bucket and setup mode', () => {
  assert.equal(catalog.length, GAMES_REGISTRY.length);
  const scenarios = [
    ...GROUP_BUCKETS.filter((b) => b.id !== '9-plus').flatMap((b) =>
      SETUP_MODES.map((s) => ({ group: b.id, setup: s.id, crowd: '9-12' }))
    ),
    ...CROWD_SUBRANGES.flatMap((c) =>
      SETUP_MODES.map((s) => ({ group: '9-plus', setup: s.id, crowd: c.id }))
    ),
  ];

  for (const input of scenarios) {
    const plan = buildStayHomePlan(input, catalog);
    assert.ok(plan.featuredGame, `Missing featured game for ${JSON.stringify(input)}`);
    assert.equal(plan.threeRoundProgram.length, 3, `Expected 3-round program for ${JSON.stringify(input)}`);

    const requiredMode = input.setup === 'one-phone' ? 'pass_and_play' : 'room_code';
    const minRequiredMax =
      input.group === '2-4' ? 4 : input.group === '5-8' ? 6 : input.crowd === '9-12' ? 10 : input.crowd === '13-16' ? 13 : 17;

    const allReturned = [plan.featuredGame, ...plan.rosterGames, ...plan.threeRoundProgram.map((r) => r.game)];
    for (const g of allReturned) {
      const reg = registryBySlug.get(g.slug);
      assert.ok(reg, `Unknown game slug ${g.slug}`);
      assert.ok(reg.modes.includes(requiredMode), `${g.slug} missing mode ${requiredMode}`);
      assert.ok(reg.maxPlayers >= minRequiredMax, `${g.slug} maxPlayers ${reg.maxPlayers} < ${minRequiredMax} for ${JSON.stringify(input)}`);
      assert.notEqual(reg.engine, 'E09', `${g.slug} should not be a solo daily puzzle`);
    }
  }
});

test('17-32 crowd tier honestly shows free split rooms alongside optional $4.99 72h Weekend Pass and enforces per-game caps', () => {
  const bigLive = buildStayHomePlan({ group: '9-plus', crowd: '17-32', setup: 'living-room' }, catalog);
  assert.equal(bigLive.capacityNotice.tone, 'choice');
  assert.match(bigLive.capacityNotice.headline, /2 free rooms \(\$0\)/i);
  assert.match(bigLive.capacityNotice.headline, /\$4\.99 72h Pass/i);
  assert.match(bigLive.capacityNotice.detail, /Word Mole stays capped at 12/i);
  for (const g of [bigLive.featuredGame, ...bigLive.rosterGames]) {
    assert.ok(g.maxPlayers >= 17, `Expected >=17 cap for 17-32 room game ${g.slug}`);
  }

  const bigOnePhone = buildStayHomePlan({ group: '9-plus', crowd: '17-32', setup: 'one-phone' }, catalog);
  assert.match(bigOnePhone.capacityNotice.detail, /never uses a Weekend Pass/i);
});

test('sanitizePreviewJoke strips unsafe characters and bounds length cleanly', () => {
  assert.equal(sanitizePreviewJoke('<script>alert(1)</script>'), 'scriptalert(1)/script');
  assert.equal(sanitizePreviewJoke('   ').length > 0, true);
  assert.ok(sanitizePreviewJoke('a'.repeat(120)).length <= 56);
});

test('SSR route, canonical, schema, 6 visible FAQs, 308/404/405 and POST game deep-link redirects work', async () => {
  const res = await load(stayHomePickerPath);
  assert.equal(res.status, 200);
  const html = await res.text();

  const nodes = [...elements(parse(html, { scriptingEnabled: false }))];
  const h1s = nodes.filter((n) => n.tagName === 'h1');
  assert.equal(h1s.length, 1);
  assert.match(clean(h1s[0]), /Free Browser Party Games/i);

  const canonical = nodes.find((n) => n.tagName === 'link' && attr(n, 'rel') === 'canonical');
  assert.equal(attr(canonical, 'href'), `${origin}${stayHomePickerPath}`);

  const ldBlocks = nodes
    .filter((n) => n.tagName === 'script' && attr(n, 'type') === 'application/ld+json')
    .map((n) => JSON.parse(text(n)));
  const webApp = ldBlocks.find((b) => b['@type'] === 'WebApplication');
  assert.ok(webApp);
  assert.equal(webApp.offers.price, '0');
  assert.equal('aggregateRating' in webApp, false);

  const faqSchema = ldBlocks.find((b) => b['@type'] === 'FAQPage');
  const details = nodes.filter((n) => n.tagName === 'details');
  assert.equal(details.length, 6);
  assert.equal(faqSchema.mainEntity.length, 6);

  // Core pricing redlines & Weekend Pass bridge links
  assert.match(html, /\$4\.99 one-time/i);
  assert.match(html, /no subscription or auto-renewal/i);
  assert.match(html, /href="\/\?pass=weekend"/);
  assert.match(html, /href="\/pricing"/);
  assert.match(html, /href="\/#clAiPartyPackStudio"/);
  assert.doesNotMatch(html, /\$12\b/);

  // Query-parameter SSR state (Zoom + 2-4)
  const zoomRes = await load(`${stayHomePickerPath}?group=2-4&setup=zoom`);
  assert.equal(zoomRes.status, 200);
  const zoomHtml = await zoomRes.text();
  assert.match(zoomHtml, /Start Free Zoom Room: Mind Dial/);

  // Trailing slash 308, extra segment 404, HEAD 200, PUT 405
  const noSlash = await load('/free-browser-party-games?group=9-plus');
  assert.equal(noSlash.status, 308);
  assert.equal(noSlash.headers.get('location'), `${origin}${stayHomePickerPath}?group=9-plus`);
  assert.equal((await load('/free-browser-party-games/extra')).status, 404);
  assert.equal((await load(stayHomePickerPath, { method: 'HEAD' })).status, 200);
  assert.equal((await load(stayHomePickerPath, { method: 'PUT' })).status, 405);

  // POST with valid game slug -> 303 /?host=XXXX&game=word-mole
  const postWithGame = await load(stayHomePickerPath, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'game=word-mole',
  });
  assert.equal(postWithGame.status, 303);
  assert.match(postWithGame.headers.get('location') || '', /^\/\?host=[A-Z2-9]{4}&game=word-mole$/);

  // POST with unknown/malicious slug -> sanitized fallback /?host=XXXX
  const postBadGame = await load(stayHomePickerPath, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: 'game=https://evil.example',
  });
  assert.equal(postBadGame.status, 303);
  assert.match(postBadGame.headers.get('location') || '', /^\/\?host=[A-Z2-9]{4}$/);

  // Empty POST -> 303 /?host=XXXX
  const postEmpty = await load(stayHomePickerPath, { method: 'POST' });
  assert.equal(postEmpty.status, 303);
  assert.match(postEmpty.headers.get('location') || '', /^\/\?host=[A-Z2-9]{4}$/);
});

test('static assets, OG SVG, sitemap (265), llms.txt and cross-links are wired', async () => {
  assert.equal((await load('/css/stay-home-picker.css?v=1')).status, 200);
  assert.equal((await load('/js/stay-home-picker.js?v=1')).status, 200);
  assert.equal((await load('/js/stay-home-picker-engine.js')).status, 200);

  const og = await load('/og/free-browser-party-games.svg');
  assert.equal(og.status, 200);
  assert.equal(og.headers.get('content-type'), 'image/svg+xml; charset=utf-8');
  assert.match(await og.text(), /Free Browser Party Games/);

  const sitemapXml = await (await load('/sitemap.xml')).text();
  assert.ok(sitemapXml.includes(`<loc>${origin}${stayHomePickerPath}</loc>`));
  const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 265);

  const llms = await (await load('/llms.txt')).text();
  assert.ok(llms.includes(`${origin}${stayHomePickerPath}`));

  for (const from of ['/', '/zoom-party-games/', '/game-night-room-planner/', '/tie-breaker-games-for-adults/']) {
    const html = await (await load(from)).text();
    assert.ok(html.includes(`href="${stayHomePickerPath}"`), `Expected link from ${from}`);
  }
});
