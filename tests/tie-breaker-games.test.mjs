import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { load, origin } from '../scripts/local-worker.mjs';
import { validateRoomRoute } from '../worker/room-relay.ts';
import {
  HOST_CHEAT_SHEET_ROUNDS,
  TIE_BREAKER_CHALLENGES,
  buildShareText,
  drawNextChallenge,
  filterChallenges,
  normalizeTieBreakerQuery,
  validateEmailAddress,
} from '../public/js/tie-breaker-engine.js';

function createMemoryD1(db) {
  return {
    prepare(sql) {
      return {
        run: async () => {
          db.prepare(sql).run();
          return { success: true };
        },
        bind(...values) {
          return {
            run: async () => {
              db.prepare(sql).run(...values);
              return { success: true };
            },
          };
        },
      };
    },
  };
}

test('tie-breaker page redirects cleanly, renders SSR SEO + JSON-LD + links + pricing + email form', async () => {
  const redirect = await load('/tie-breaker-games-for-adults?players=10');
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get('location'), `${origin}/tie-breaker-games-for-adults/?players=10`);

  const res = await load('/tie-breaker-games-for-adults/?players=6&vibe=office');
  assert.equal(res.status, 200);
  const html = await res.text();

  // Single head metadata tags & clean canonical without query string
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  assert.equal(html.match(/<title>[\s\S]*?<\/title>/g)?.length, 1);
  assert.equal(html.match(/<meta name="description" content="[^"]+"/g)?.length, 1);
  assert.equal(html.match(/<link rel="canonical"/g)?.length, 1);
  assert.ok(html.includes(`rel="canonical" href="${origin}/tie-breaker-games-for-adults/"`));
  assert.match(html, /<html\b[^>]*data-shipsite-version-id="ver_cl_b2"/);
  assert.doesNotMatch(html, /noindex/i);
  assert.doesNotMatch(html, /\?host=/);
  assert.doesNotMatch(html, /\/api\/ai-party-pack/);

  // Assets linked with cache-busting query
  assert.match(html, /href="\/css\/tie-breaker\.css\?v=1"/);
  assert.match(html, /<script type="module" src="\/js\/tie-breaker\.js\?v=1"><\/script>/);

  // Structured data: WebPage + FAQPage (6 matching visible details) + BreadcrumbList
  const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) =>
    JSON.parse(m[1])
  );
  assert.ok(ldBlocks.some((b) => b['@type'] === 'WebPage' && b.url === `${origin}/tie-breaker-games-for-adults/`));
  assert.ok(ldBlocks.some((b) => b['@type'] === 'BreadcrumbList' && b.itemListElement?.length === 3));
  const faqSchema = ldBlocks.find((b) => b['@type'] === 'FAQPage');
  assert.ok(faqSchema && faqSchema.mainEntity?.length === 6);
  assert.equal(html.match(/<details>/g)?.length, 6);

  // Direct launch links to core free games
  for (const href of ['/word-mole', '/relay-trivia', '/flash-buzzer', '/icebreaker-wheel/', '/wit-duel', '/mind-dial']) {
    assert.ok(html.includes(`href="${href}"`), `Missing direct launch link: ${href}`);
  }

  // First-party email capture form + honeypot + privacy link
  assert.match(html, /<form id="clTieEmailForm"[^>]*action="\/api\/email-report" method="post"/);
  assert.match(html, /name="source_path" value="\/tie-breaker-games-for-adults\/"/);
  assert.match(html, /name="website"/);
  assert.match(html, /name="marketing_opt_in"/);
  assert.match(html, /href="\/privacy"/);
  assert.match(html, /href="\/terms#refunds"/);
  assert.match(html, /10-Round Adult Tie-Breaker Host Cheat Sheet/);

  // Strict truthful pricing disclosure (no fake subscription claims)
  assert.match(html, /\$4\.99/);
  assert.match(html, /72 hours/i);
  assert.match(html, /no auto-renewal/i);
  assert.match(html, /16 active players/i);
  assert.match(html, /17–32/);
  assert.match(html, /href="\/\?pass=weekend"/);
  assert.doesNotMatch(html, /\$9\.99|\$19\/mo|monthly subscription|annual subscription/i);

  // Deliberate POST room launch action
  assert.match(html, /<form class="tb-room-bar" action="\/tie-breaker-games-for-adults\/" method="post">/);
  const points = [];
  const SITE_FUNNEL = { writeDataPoint: (pt) => points.push(pt) };
  const postRes = await load('/tie-breaker-games-for-adults/', { method: 'POST' }, { SITE_FUNNEL });
  assert.equal(postRes.status, 303);
  assert.equal(postRes.headers.get('cache-control'), 'no-store');
  const location = postRes.headers.get('location');
  assert.match(location, /^\/\?host=[A-Z2-9]{4}$/);
  assert.ok(validateRoomRoute(location.slice(-4)));
  assert.equal(points.at(-1)?.blobs?.[0], 'room_host_redirect');
  assert.equal(points.at(-1)?.blobs?.[1], '/tie-breaker-games-for-adults/');

  // Method & subpath guards
  assert.equal((await load('/tie-breaker-games-for-adults/', { method: 'PUT' })).status, 405);
  assert.equal((await load('/tie-breaker-games-for-adults/extra')).status, 404);
});

test('static assets, OG SVG, sitemap (263), llms.txt and contextual internal links are wired', async () => {
  for (const path of ['/css/tie-breaker.css?v=1', '/js/tie-breaker.js?v=1', '/js/tie-breaker-engine.js']) {
    const res = await load(path);
    assert.equal(res.status, 200, path);
  }
  const ogRes = await load('/og/tie-breaker-games-for-adults.svg');
  assert.equal(ogRes.status, 200);
  assert.match(await ogRes.text(), /Tie-Breaker Games for Adults/);

  const sitemapXml = await (await load('/sitemap.xml')).text();
  const locs = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, 263, `Expected sitemap count 263 (262 -> 263), got ${locs.length}`);
  assert.ok(locs.includes(`${origin}/tie-breaker-games-for-adults/`));

  assert.match(await (await load('/llms.txt')).text(), /https:\/\/couchlobby\.com\/tie-breaker-games-for-adults\//);
  assert.match(await (await load('/')).text(), /href="\/tie-breaker-games-for-adults\/"/);
  assert.match(await (await load('/guides/icebreaker-games-for-adults')).text(), /href="\/tie-breaker-games-for-adults\/"/);
  assert.match(await (await load('/icebreaker-wheel/')).text(), /href="\/tie-breaker-games-for-adults\/"/);
});

test('POST /api/email-report delivers 10-round tie-breaker cheat sheet and preserves honeypot', async (t) => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  const DB = createMemoryD1(db);
  const waePoints = [];
  const SITE_FUNNEL = { writeDataPoint: (pt) => waePoints.push(pt) };

  const origFetch = globalThis.fetch;
  const resendCalls = [];
  globalThis.fetch = async (url, init) => {
    resendCalls.push({ url, init });
    return new Response(JSON.stringify({ id: 're_tb_123' }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };
  t.after(() => {
    globalThis.fetch = origFetch;
  });

  // Honeypot silent 200 — no D1 row, no email
  const hpRes = await load(
    '/api/email-report',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.41' },
      body: JSON.stringify({
        email: 'bot@spam.example',
        website: 'https://spam.example',
        source_path: '/tie-breaker-games-for-adults/',
      }),
    },
    { DB, SITE_FUNNEL, RESEND_API_KEY: 're_test_key' }
  );
  assert.equal(hpRes.status, 200);
  assert.deepEqual(await hpRes.json(), { ok: true });
  assert.equal(resendCalls.length, 0);
  assert.equal(waePoints.at(-1)?.blobs?.[2], 'honeypot');

  // Real submission persists source_path and sends cheat sheet email
  const res = await load(
    '/api/email-report',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'cf-connecting-ip': '203.0.113.42' },
      body: JSON.stringify({
        email: 'Host@AdultParty.Example',
        website: '',
        source_path: '/tie-breaker-games-for-adults/',
        marketing_opt_in: false,
        summary: { guide: 'tie-breaker-host-cheat-sheet', players: 10, vibe: 'office', category: 'all' },
      }),
    },
    { DB, SITE_FUNNEL, RESEND_API_KEY: 're_test_key' }
  );
  assert.equal(res.status, 200);
  const json = await res.json();
  assert.equal(json.ok, true);
  assert.equal(json.persisted, true);
  assert.equal(json.emailed, true);
  assert.equal(resendCalls.length, 1);

  const mail = JSON.parse(resendCalls[0].init.body);
  assert.equal(mail.subject, 'Your 10-Round Adult Tie-Breaker Host Cheat Sheet & Room Link');
  assert.match(mail.html, /10-Round Adult Tie-Breaker Host Cheat Sheet/);
  assert.match(mail.html, new RegExp(json.roomCode));
  assert.match(mail.text, /Round 10/);
  assert.equal(HOST_CHEAT_SHEET_ROUNDS.length, 10);

  const rows = db.prepare('SELECT email, source_path, marketing_opt_in FROM email_leads').all();
  assert.equal(rows.length, 1);
  assert.equal(rows[0].email, 'host@adultparty.example');
  assert.equal(rows[0].source_path, '/tie-breaker-games-for-adults/');
  assert.equal(rows[0].marketing_opt_in, 0);

  // Non-JS / pre-hydration form-urlencoded submission preserves source_path routing
  const formRes = await load(
    '/api/email-report',
    {
      method: 'POST',
      headers: {
        'content-type': 'application/x-www-form-urlencoded',
        'cf-connecting-ip': '203.0.113.43',
      },
      body: 'email=nojs%40example.com&website=&source_path=%2Ftie-breaker-games-for-adults%2F',
    },
    { DB, SITE_FUNNEL, RESEND_API_KEY: 're_test_key' }
  );
  assert.equal(formRes.status, 200);
  const formJson = await formRes.json();
  assert.equal(formJson.ok, true);
  assert.equal(formJson.emailed, true);
  assert.equal(resendCalls.length, 2);
  const formMail = JSON.parse(resendCalls[1].init.body);
  assert.equal(formMail.subject, 'Your 10-Round Adult Tie-Breaker Host Cheat Sheet & Room Link');
  assert.match(formMail.html, /10-Round Adult Tie-Breaker Host Cheat Sheet/);
  assert.match(formMail.text, /Round 10/);
});

test('pure tie-breaker engine clamps players, filters, cycles without repeats, formats share text & validates email', () => {
  assert.ok(TIE_BREAKER_CHALLENGES.length >= 16);
  assert.equal(normalizeTieBreakerQuery({ players: 1 }).players, 2);
  assert.equal(normalizeTieBreakerQuery({ players: 99 }).players, 16);
  assert.equal(normalizeTieBreakerQuery({ vibe: 'bad' }).vibe, 'all');
  assert.equal(normalizeTieBreakerQuery({ cat: 'rapid-word' }).category, 'rapid-word');

  const office = filterChallenges({ players: 8, vibe: 'office', category: 'all' });
  assert.equal(office.exactMatch, true);
  assert.ok(office.pool.length >= 5);
  assert.ok(office.pool.every((c) => c.vibes.includes('office') && 8 >= c.minPlayers && 8 <= c.maxPlayers));

  const duel2 = filterChallenges({ players: 2, vibe: 'all', category: 'all' });
  assert.ok(duel2.pool.every((c) => c.minPlayers <= 2 && c.maxPlayers >= 2));

  const subset = office.pool.slice(0, 3);
  let seen = [];
  const drawnIds = [];
  for (let i = 0; i < 3; i++) {
    const step = drawNextChallenge(subset, seen, () => 0);
    assert.equal(step.cycled, false);
    seen = step.nextSeenIds;
    drawnIds.push(step.challenge.id);
  }
  assert.equal(new Set(drawnIds).size, 3);
  const wrap = drawNextChallenge(subset, seen, () => 0);
  assert.equal(wrap.cycled, true);

  const text = buildShareText(subset[0], 10);
  assert.match(text, /60-Second Tie-Breaker \(10 players\)/);
  assert.match(text, /https:\/\/couchlobby\.com\//);

  assert.equal(validateEmailAddress('host@example.com'), true);
  assert.equal(validateEmailAddress('bad email@example.com'), false);
  assert.equal(validateEmailAddress('nope@localhost'), false);
  assert.equal(validateEmailAddress('a..b@example.com'), false);
});
