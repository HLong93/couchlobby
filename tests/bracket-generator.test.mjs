// node --experimental-strip-types --test tests/bracket-generator.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { load, origin } from '../scripts/local-worker.mjs';
import { validateRoomRoute } from '../worker/room-relay.ts';
import {
  applyBulkTeams,
  computeBracket,
  createBracketState,
  decodeStateFromHash,
  encodeStateToHash,
  formatBracketText,
  loadPreset,
  MAX_TEAM_NAME_LEN,
  pickWinner,
  resetResults,
  resizeBracket,
  shuffleSeeds,
  standardSeedOrder,
  updateTeamName,
  VALID_SIZES,
} from '../public/js/bracket-engine.js';

test('standardSeedOrder keeps every seed 1..N once and puts #1 and #2 in opposite halves', () => {
  for (const size of VALID_SIZES) {
    const order = standardSeedOrder(size);
    assert.equal(order.length, size);
    assert.deepEqual([...order].sort((a, b) => a - b), Array.from({ length: size }, (_, i) => i + 1));
    const half = size / 2;
    const left = order.slice(0, half);
    const right = order.slice(half);
    assert.ok(left.includes(1) && right.includes(2), `Size ${size} must separate #1 and #2`);
    assert.equal(order[0], 1);
    assert.equal(order[1], size);
  }
  assert.deepEqual(standardSeedOrder(4), [1, 4, 2, 3]);
  assert.deepEqual(standardSeedOrder(8), [1, 8, 4, 5, 2, 7, 3, 6]);
});

test('advancing winners reaches champion across 4, 8, 16, and 32-team brackets', () => {
  for (const size of VALID_SIZES) {
    let state = createBracketState({ size, title: `${size}-Team Cup` });
    const roundCount = Math.log2(size);
    for (let r = 0; r < roundCount; r++) {
      const matchCount = size / 2 ** (r + 1);
      for (let m = 0; m < matchCount; m++) {
        state = pickWinner(state, r, m, m % 2);
      }
    }
    const computed = computeBracket(state);
    assert.equal(computed.completedMatches, size - 1);
    assert.equal(computed.totalMatches, size - 1);
    assert.ok(computed.champion && computed.champion.name);
  }
});

test('upstream winner changes cascade forward and clear stale downstream picks; toggle undo works; TBD pick is a no-op', () => {
  let state = loadPreset('game-night-8');

  // Cannot pick an empty TBD slot in round 2
  const afterTbd = pickWinner(state, 1, 0, 0);
  assert.equal(afterTbd, state);

  // Advance QF0 slot0 -> SF0 slot0 -> Final slot0
  state = pickWinner(state, 0, 0, 0);
  state = pickWinner(state, 0, 1, 0);
  state = pickWinner(state, 1, 0, 0);
  state = pickWinner(state, 0, 2, 0);
  state = pickWinner(state, 0, 3, 0);
  state = pickWinner(state, 1, 1, 0);
  state = pickWinner(state, 2, 0, 0);
  assert.ok(computeBracket(state).champion);

  // Flip QF0 to slot1: SF0 (which had picked slot0) and Final (which had picked slot0) must clear
  state = pickWinner(state, 0, 0, 1);
  const cascaded = computeBracket(state);
  assert.equal(cascaded.rounds[0].matches[0].winnerSlot, 1);
  assert.equal(cascaded.rounds[1].matches[0].winnerSlot, null);
  assert.equal(cascaded.rounds[2].matches[0].winnerSlot, null);
  assert.equal(cascaded.champion, null);

  // Toggling same winner clears it
  state = pickWinner(state, 0, 0, 1);
  assert.equal(computeBracket(state).rounds[0].matches[0].winnerSlot, null);
});

test('shuffleSeeds reorders teams deterministically and clears winners', () => {
  let state = loadPreset('quick-playoff-4');
  state = pickWinner(state, 0, 0, 0);
  assert.equal(computeBracket(state).completedMatches, 1);

  let tick = 0;
  const rng = () => [0.2, 0.7, 0.1][tick++ % 3];
  const shuffled = shuffleSeeds(state, rng);
  assert.equal(computeBracket(shuffled).completedMatches, 0);
  assert.deepEqual([...shuffled.teams].sort(), [...state.teams].sort());
  assert.notDeepEqual(shuffled.teams, state.teams);
});

test('resizeBracket preserves existing team names and resets winners', () => {
  let state = loadPreset('quick-playoff-4');
  state = updateTeamName(state, 0, 'Alpha Owls');
  state = pickWinner(state, 0, 0, 0);

  const grown = resizeBracket(state, 8);
  assert.equal(grown.size, 8);
  assert.equal(grown.teams[0], 'Alpha Owls');
  assert.equal(grown.teams[7], 'Team 8');
  assert.equal(computeBracket(grown).completedMatches, 0);

  const shrunk = resizeBracket(grown, 4);
  assert.equal(shrunk.size, 4);
  assert.equal(shrunk.teams[0], 'Alpha Owls');
  assert.equal(shrunk.teams.length, 4);
});

test('applyBulkTeams supports newlines, commas, blanks, control chars, and length caps', () => {
  const base = createBracketState({ size: 4 });
  const fromLines = applyBulkTeams(base, '  One\u0007\n\nTwo\n' + 'X'.repeat(80));
  assert.equal(fromLines.teams[0], 'One');
  assert.equal(fromLines.teams[1], 'Two');
  assert.equal(fromLines.teams[2].length, MAX_TEAM_NAME_LEN);
  assert.equal(fromLines.teams[3], 'Team 4');

  const fromCommas = applyBulkTeams(base, 'North, South, East, West');
  assert.deepEqual(fromCommas.teams, ['North', 'South', 'East', 'West']);

  const cleared = resetResults(pickWinner(fromCommas, 0, 0, 0));
  assert.equal(computeBracket(cleared).completedMatches, 0);
  assert.deepEqual(cleared.teams, fromCommas.teams);
});

test('URL hash round-trip preserves unicode names, 32-team brackets, and rejects garbage cleanly', () => {
  let state = createBracketState({
    size: 32,
    title: '夜宵杯 🏆 Finals',
    teams: Array.from({ length: 32 }, (_, i) => (i === 0 ? '队名 🔥 Alpha' : `Squad ${i + 1}`)),
  });
  state = pickWinner(state, 0, 0, 0);
  state = pickWinner(state, 0, 1, 1);

  const hash = encodeStateToHash(state);
  assert.match(hash, /^#b=[A-Za-z0-9_-]+$/);
  const decoded = decodeStateFromHash(hash);
  assert.deepEqual(decoded, state);

  for (const bad of ['', '#', '#b=!!!', '#b=aGVsbG8', '#other=1']) {
    assert.equal(decodeStateFromHash(bad), null);
  }
});

test('formatBracketText renders title, rounds, winners, champion, and canonical URL', () => {
  let state = loadPreset('quick-playoff-4');
  state = pickWinner(state, 0, 0, 0);
  state = pickWinner(state, 0, 1, 0);
  state = pickWinner(state, 1, 0, 0);
  const txt = formatBracketText(state);
  assert.match(txt, /Friday Quick Playoff \(4-Team Single Elimination\)/);
  assert.match(txt, /=== Semifinals ===/);
  assert.match(txt, /=== Final ===/);
  assert.match(txt, /CHAMPION: #1 Couch Aces/);
  assert.match(txt, /https:\/\/couchlobby\.com\/bracket-generator\//);
});

test('SSR /bracket-generator/ route has SEO metadata, matching FAQs, redirects, POST room action, OG card, and 404 boundaries', async () => {
  const path = '/bracket-generator/';
  const redirect = await load('/bracket-generator?via=test');
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get('location'), origin + path + '?via=test');

  const res = await load(path);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.equal(html.match(/<h1\b/g)?.length, 1);
  assert.equal(html.match(/<title>.*Bracket Generator.*<\/title>/g)?.length, 1);
  assert.equal(html.match(/<meta name="description" content="[^"]+"/g)?.length, 1);
  assert.ok(html.includes(`rel="canonical" href="${origin}${path}"`));
  assert.doesNotMatch(html, /noindex/i);
  assert.ok(html.includes('href="/#clAiPartyPackStudio"'));
  assert.ok(html.includes('href="/?pass=weekend"'));

  const jsonLds = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) =>
    JSON.parse(m[1])
  );
  const app = jsonLds.find((b) => Array.isArray(b['@type']) && b['@type'].includes('WebApplication'));
  assert.ok(app, 'Missing co-typed WebApplication schema');
  assert.ok(app['@type'].includes('VideoGame'));
  assert.equal(app.url, origin + path);
  assert.equal(app.offers.price, '0');
  assert.equal('aggregateRating' in app, false);

  const faq = jsonLds.find((b) => b['@type'] === 'FAQPage');
  assert.equal(faq.mainEntity.length, 5);
  for (const item of faq.mainEntity) {
    assert.ok(html.includes(`<summary>${item.name}</summary><p>${item.acceptedAnswer.text}</p>`));
  }

  const post = await load(path, { method: 'POST' });
  assert.equal(post.status, 303);
  assert.equal(post.headers.get('cache-control'), 'no-store');
  const loc = post.headers.get('location') || '';
  assert.match(loc, /^\/\?host=[A-Z2-9]{4}$/);
  assert.ok(validateRoomRoute(loc.slice(-4)));

  assert.equal((await load(path, { method: 'PUT' })).status, 405);

  const og = await load('/og/bracket-generator.svg');
  assert.equal(og.status, 200);
  assert.match(og.headers.get('content-type') || '', /^image\/svg\+xml/);
  assert.match(await og.text(), /Tournament Bracket Generator/);

  assert.equal((await load('/bracket-generator/missing')).status, 404);

  assert.ok((await (await load('/sitemap.xml')).text()).includes(`<loc>${origin}${path}</loc>`));
  assert.ok((await (await load('/')).text()).includes(`href="${path}"`));
  assert.ok((await (await load('/guides')).text()).includes(`href="${path}"`));
  assert.ok((await (await load('/llms.txt')).text()).includes(`${origin}${path}`));
});
