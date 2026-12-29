// node --experimental-strip-types --test tests/icebreaker-wheel.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import worker from '../worker/index.ts';
import { decks } from '../worker/icebreaker-wheel.ts';
import { Deck, Round, spinAngle } from '../public/js/icebreaker-round.js';

const presets = decks['Remote Standup'];
const origin = 'https://couchlobby.com';
const get = (path, env = {}, init) => worker.fetch(new Request(origin + path, init), env);

test('four original decks of distinct, nonempty English questions', () => {
  assert.deepEqual(Object.keys(decks), ['Remote Standup', 'New Team Onboarding', 'Friday Fun', 'House Party']);
  for (const deck of Object.values(decks)) assert.ok(deck.length >= 15);
  const all = Object.values(decks).flat();
  assert.equal(new Set(all).size, all.length);
  for (const q of all) assert.match(q, /^[A-Z].+\?$/);
});

test('seed 0 reproduces the specified Fisher–Yates order; skip is limited and never extends play', () => {
  const game = new Round(new Deck(['L1', 'L2', 'L3', 'L4', 'L5', 'L6']), true, 0, 1000);
  assert.equal(game.seconds, 90);
  for (const elapsed of [0, 30000, 60000]) {
    game.update(1000 + elapsed, 'skip');
    game.update(1001 + elapsed, 'skip');
  }
  assert.deepEqual(game.history, ['L5', 'L1', 'L3', 'L4', 'L6', 'L2']);
  game.update(91000, 'skip');
  game.update(92000, 'end');
  assert.deepEqual([game.state, game.seconds, game.history.length], ['finished', 0, 6]);
});

test('monotonic boundaries, pause/resume and a suspended frame do not swallow turns', () => {
  const game = new Round(new Deck(presets), true, 42, 0);
  game.update(20000, 'pause');
  game.update(70000, 'skip');
  assert.deepEqual([game.state, game.seconds, game.history.length], ['paused', 70, 1]);
  game.update(80000, 'resume');
  for (const [elapsed, turn, seconds] of [[29999, 1, 61], [30000, 2, 60], [60000, 3, 30], [89999, 3, 1], [90000, 3, 0]]) {
    game.update(60000 + elapsed);
    assert.deepEqual([game.turn, game.seconds], [turn, seconds]);
  }
  const delayed = new Round(new Deck(presets), true, 42, 0);
  delayed.update(95000, 'skip');
  assert.deepEqual(delayed.history, game.history);
  assert.equal(delayed.state, 'finished');
  const early = new Round(new Deck(presets), true, 42, 0);
  early.update(15000, 'end');
  early.update(95000);
  assert.deepEqual([early.state, early.seconds], ['ended', 75]);
});

test('no repeats across replays until refill, including a draw on the cycle boundary', () => {
  const deck = new Deck(presets);
  const history = [];
  for (let i = 0; i < 16; i++) {
    const game = new Round(deck, true, i, 0);
    for (const time of [0, 30000, 60000]) game.update(time, 'skip');
    assert.equal(new Set(game.history).size, 6);
    history.push(...game.history);
  }
  for (let i = 0; i < history.length; i += presets.length) {
    assert.deepEqual(new Set(history.slice(i, i + presets.length)), new Set(presets));
  }
  const free = new Deck(presets);
  assert.equal(new Round(free, false, 7, 0).question, new Round(free, false, 7, 0).question);
});

test('custom questions are bounded, normalized, asked first and removable in just this deck', () => {
  const deck = new Deck(presets);
  for (const bad of ['  ', 'x'.repeat(161), 'a\u202eb', presets[0].toUpperCase()]) assert.ok(deck.add(bad));
  assert.equal(deck.add('  What  next? '), '');
  assert.ok(deck.add('what next?'));
  for (let i = 0; i < 7; i++) assert.equal(deck.add(`Question ${i}?`), '');
  assert.ok(deck.add('One more?'));
  const game = new Round(deck, true, 0, 0);
  assert.equal(game.question, 'What next?');
  deck.remove('What next?');
  deck.remove('Question 0?');
  assert.ok(!deck.questions.includes('What next?'));
  assert.equal(new Round(deck, true, 1, 0).question, 'Question 1?');
  assert.deepEqual(new Deck(presets).questions, presets);
});

test('every sector finishes under the pointer, independently of the animation clock', () => {
  for (let size = 16; size <= 24; size++) {
    let angle = 0;
    for (let i = 0; i < size; i++) {
      const target = spinAngle(angle, i, size);
      assert.ok(target - angle >= 359.999);
      const turns = target / 360 + i / size;
      assert.ok(Math.abs(turns - Math.round(turns)) < 1e-8);
      angle = target;
    }
  }
});

test('SSR has one canonical, H1, title, description, matching FAQs and one sitemap entry', async () => {
  const path = '/icebreaker-wheel/';
  const res = await get(path + '?private=omit');
  assert.equal(res.status, 200);
  const html = await res.text();
  for (const re of [/<h1\b/g, /<title>.*Icebreaker Wheel.*<\/title>/g, /<meta name="description" content="[^"]+"/g, /<link rel="canonical"/g]) {
    assert.equal(html.match(re)?.length, 1);
  }
  assert.ok(html.includes(`rel="canonical" href="${origin}${path}"`));
  assert.doesNotMatch(html, /private=omit|clarity-consent|account-nav|lobby\.js/);
  const [app, faq] = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(m => JSON.parse(m[1]));
  assert.equal(app['@type'], 'SoftwareApplication');
  assert.equal(app.url, origin + path);
  assert.equal(app.offers.price, '0');
  assert.equal(faq['@type'], 'FAQPage');
  for (const q of faq.mainEntity) assert.ok(html.includes(`<summary>${q.name}</summary><p>${q.acceptedAnswer.text}</p>`));
  assert.ok(html.includes('<aside id="next" hidden>'));
  assert.ok(html.includes('href="/?pass=weekend">Weekend Party Pass · $4.99'));
  const sitemap = await (await get('/sitemap.xml')).text();
  assert.equal(sitemap.split(`<loc>${origin}${path}</loc>`).length, 2);
  assert.ok((await (await get('/guides')).text()).includes(`href="${path}"`));
  const redirect = await get('/icebreaker-wheel?via=guide');
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get('location'), origin + path + '?via=guide');
});

test('asset misses stay 404, not a wheel or lobby; known game, room and join paths keep the app', async () => {
  const home = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  const env = { ASSETS: { fetch: async req => new URL(req.url).pathname === '/index.html'
    ? new Response(home) : new Response('Missing', { status: 404 }) } };
  for (const path of ['/icebreaker-wheel/missing', '/icebreaker-wheel-extra', '/unknown', '/unknown/rules', '/js/unknown.js?v=1']) {
    const res = await get(path, env);
    assert.equal(res.status, 404, path);
    assert.notEqual(res.headers.get('cache-control'), 'public, max-age=31536000, immutable');
  }
  for (const path of ['/', '/category-sprint', '/choice-wheel', '/tv', '/join/ABCD', '/room/ABCD']) {
    const res = await get(path, env);
    assert.equal(res.status, 200, path);
    assert.match(await res.text(), /\/js\/lobby\.js/);
  }
});

test('WebSocket upgrades still route by room code, not a client-supplied paid entitlement', async () => {
  const { roomCode, wsUrl } = await (await get('/api/room/create')).json();
  const path = `/api/room/${roomCode}/ws`;
  assert.equal(wsUrl, `wss://couchlobby.com${path}`);
  assert.equal((await get(path)).status, 426);
  const env = { PARTY_ROOM: { idFromName: name => name, get: id => ({ fetch(req) {
    const url = new URL(req.url);
    assert.equal(id, roomCode);
    assert.equal(url.searchParams.get('code'), roomCode);
    assert.equal(url.searchParams.has('weekendUntil'), false);
    return new Response(req.headers.get('Upgrade') || url.pathname);
  } }) } };
  assert.equal(await (await get(path + '?weekendUntil=9999999999999', env, { headers: { Upgrade: 'websocket' } })).text(), 'websocket');
  assert.equal(await (await get(`/api/room/${roomCode}/info`, env)).text(), '/info');
});
