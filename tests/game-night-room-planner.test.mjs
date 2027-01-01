import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load, origin } from '../scripts/local-worker.mjs';
import { validateRoomRoute } from '../worker/room-relay.ts';
import { GAMES_REGISTRY } from '../src/data/games-registry.ts';
import {
  DEFAULT_PLANNER_INPUT,
  FREE_ROOM_CAP,
  PASS_ROOM_CAP,
  buildRoomPlan,
  clampPlannerInput,
  evaluateGameForPlan,
  partitionIntoRooms,
  sanitizeCatalog,
} from '../public/js/room-planner-engine.js';

const CATALOG = sanitizeCatalog(GAMES_REGISTRY);
const bySlug = new Map(CATALOG.map((g) => [g.slug, g]));

test('/game-night-room-planner/ routing, SSR SEO, assets, discoverability, and POST host flow', async () => {
  const redirect = await load('/game-night-room-planner?players=18&game=word-mole');
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get('location'), origin + '/game-night-room-planner/?players=18&game=word-mole');

  // Query params must NOT pollute canonical URL
  const page = await load('/game-night-room-planner/?players=20&game=split-dilemma');
  assert.equal(page.status, 200);
  const source = await page.text();

  assert.equal((source.match(/<h1\b/gi) || []).length, 1);
  assert.match(source, /<link rel="canonical" href="https:\/\/couchlobby\.com\/game-night-room-planner\/" \/>/);
  assert.match(source, /href="\/css\/room-planner\.css\?v=1"/);
  assert.match(source, /<script type="module" src="\/js\/game-night-room-planner\.js\?v=1"><\/script>/);
  assert.match(source, /<html\b[^>]*data-shipsite-version-id="ver_cl_b2"/);
  assert.doesNotMatch(source, /noindex/i);
  assert.doesNotMatch(source, /\?host=/);

  // Deliberate POST host action
  assert.match(source, /<form [^>]*action="\/game-night-room-planner\/" method="post">/);
  assert.match(source, /Start a free live room/);
  assert.match(source, /href="\/#clAiPartyPackStudio"/);

  // Embedded catalog JSON matches authoritative 100-game registry
  const jsonMatch = source.match(/<script id="room-planner-catalog" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(jsonMatch, 'Missing embedded room-planner-catalog JSON');
  const embedded = JSON.parse(jsonMatch[1]);
  assert.equal(embedded.length, GAMES_REGISTRY.length);
  assert.equal(embedded.length, 100);
  assert.equal(embedded.find((g) => g.slug === 'word-mole')?.maxPlayers, 12);
  assert.equal(embedded.find((g) => g.slug === 'split-dilemma')?.maxPlayers, 20);

  // SSR query state reflects 20 players + Split Dilemma dual option
  assert.match(source, /Free split \(10 \+ 10\) OR 1 room with Weekend Pass/);
  assert.match(source, /\$4\.99 once · 72h/);
  assert.match(source, /no auto-renewal/i);
  assert.match(source, /new rooms opened after payment confirmation/i);

  // Default load shows honest Word Mole 18-player split warning
  const defaultRes = await load('/game-night-room-planner/');
  assert.equal(defaultRes.status, 200);
  const defaultHtml = await defaultRes.text();
  assert.match(defaultHtml, /Split into 2 free rooms: 9 \+ 9 seats/);
  assert.match(defaultHtml, /Even with the \$4\.99 Weekend Party Pass, Word Mole cannot seat 18 players/);
  assert.match(defaultHtml, /href="\/word-mole\/rules"/);
  assert.match(defaultHtml, /href="\/word-mole"/);

  // Static assets & OG SVG
  assert.equal((await load('/css/room-planner.css?v=1')).status, 200);
  assert.equal((await load('/js/game-night-room-planner.js?v=1')).status, 200);
  assert.equal((await load('/js/room-planner-engine.js')).status, 200);
  const ogRes = await load('/og/game-night-room-planner.svg');
  assert.equal(ogRes.status, 200);
  assert.match(await ogRes.text(), /Party Game Room Planner/);

  // Discoverability links (1-hop from / and 2-hop via /party-games-for-large-groups/)
  assert.match(await (await load('/')).text(), /href="\/game-night-room-planner\/"/);
  assert.match(await (await load('/party-games-for-large-groups/')).text(), /href="\/game-night-room-planner\/"/);
  assert.match(await (await load('/sitemap.xml')).text(), /<loc>https:\/\/couchlobby\.com\/game-night-room-planner\/<\/loc>/);
  assert.match(await (await load('/llms.txt')).text(), /https:\/\/couchlobby\.com\/game-night-room-planner\//);

  // POST generates valid room code and logs funnel event
  const points = [];
  const SITE_FUNNEL = { writeDataPoint: (p) => points.push(p) };
  const postRes = await load('/game-night-room-planner/', { method: 'POST' }, { SITE_FUNNEL });
  assert.equal(postRes.status, 303);
  assert.equal(postRes.headers.get('cache-control'), 'no-store');
  const location = postRes.headers.get('location');
  assert.match(location, /^\/\?host=[A-Z2-9]{4}$/);
  assert.ok(validateRoomRoute(location.slice(-4)));
  assert.equal((await load(location)).status, 200);
  assert.equal(points.at(-1)?.blobs?.[1], '/game-night-room-planner/');

  // Method & subpath guards
  assert.equal((await load('/game-night-room-planner/', { method: 'PUT' })).status, 405);
  assert.equal((await load('/game-night-room-planner/extra')).status, 404);
});

test('Honest capacity math: Word Mole 18, Split Dilemma 18–20 vs 24, Flash Buzzer 24–32', () => {
  assert.equal(CATALOG.length, 100);
  assert.equal(FREE_ROOM_CAP, 16);
  assert.equal(PASS_ROOM_CAP, 32);

  // 18 players + Word Mole (cap 12): free 9+9, Pass CANNOT override game cap
  for (const device of ['phones_screen', 'remote_call']) {
    const plan = buildRoomPlan({ players: 18, device, gameSlug: 'word-mole' }, CATALOG);
    const ev = plan.selectedEvaluation;
    assert.equal(ev.status, 'split_game_cap');
    assert.equal(ev.freeEffectiveCap, 12);
    assert.equal(ev.passEffectiveCap, 12);
    assert.equal(ev.passHelps, false);
    assert.deepEqual(ev.freePlan.rooms, [9, 9]);
    assert.match(ev.honestPassNote, /Even with the \$4\.99 Weekend Party Pass/i);
    assert.match(ev.honestPassNote, /min\(32, 12\) = 12/);
    assert.ok(plan.alternativeUpgrades.length >= 1);
  }

  // 18 and 20 players + Split Dilemma (cap 20): free split OR optional $4.99 72h Pass
  const sd18 = buildRoomPlan({ players: 18, device: 'phones_screen', gameSlug: 'split-dilemma' }, CATALOG).selectedEvaluation;
  assert.equal(sd18.status, 'free_split_or_pass_single');
  assert.equal(sd18.passHelps, true);
  assert.deepEqual(sd18.freePlan.rooms, [9, 9]);
  assert.deepEqual(sd18.passPlan.rooms, [18]);
  assert.match(sd18.honestPassNote, /\$4\.99/);
  assert.match(sd18.honestPassNote, /72 hours/);
  assert.match(sd18.honestPassNote, /new rooms opened after payment confirmation/i);

  const sd20 = buildRoomPlan({ players: 20, device: 'remote_call', gameSlug: 'split-dilemma' }, CATALOG).selectedEvaluation;
  assert.equal(sd20.status, 'free_split_or_pass_single');
  assert.equal(sd20.passHelps, true);
  assert.deepEqual(sd20.freePlan.rooms, [10, 10]);

  // 24 players + Split Dilemma (cap 20): Pass STILL cannot fit 24 in a 20-player game!
  const sd24 = buildRoomPlan({ players: 24, device: 'phones_screen', gameSlug: 'split-dilemma' }, CATALOG).selectedEvaluation;
  assert.equal(sd24.status, 'split_game_cap');
  assert.equal(sd24.passEffectiveCap, 20);
  assert.equal(sd24.passHelps, false);
  assert.deepEqual(sd24.freePlan.rooms, [12, 12]);
  assert.match(sd24.honestPassNote, /min\(32, 20\) = 20/);

  // 24 and 32 players + Flash Buzzer (cap 50): Pass unlocks single room
  const fb24 = buildRoomPlan({ players: 24, device: 'remote_call', gameSlug: 'flash-buzzer' }, CATALOG).selectedEvaluation;
  assert.equal(fb24.status, 'free_split_or_pass_single');
  assert.equal(fb24.freeEffectiveCap, 16);
  assert.equal(fb24.passEffectiveCap, 32);
  assert.equal(fb24.passHelps, true);
  assert.deepEqual(fb24.freePlan.rooms, [12, 12]);

  const fb32 = buildRoomPlan({ players: 32, device: 'phones_screen', gameSlug: 'flash-buzzer' }, CATALOG).selectedEvaluation;
  assert.equal(fb32.passHelps, true);
  assert.deepEqual(fb32.freePlan.rooms, [16, 16]);
  assert.deepEqual(fb32.passPlan.rooms, [32]);
});

test('One-phone mode, missing-field exclusion, host tools, bounds, minPlayers, and zero PII', () => {
  // One-phone mode only recommends pass_and_play titles and never offers Weekend Pass
  const onePhone = buildRoomPlan({ players: 10, device: 'one_phone', gameSlug: '' }, CATALOG);
  for (const ev of [...onePhone.singleRoomFree, ...onePhone.splitRoomPicks]) {
    assert.ok(ev.game.modes.includes('pass_and_play'), `Expected pass_and_play on ${ev.game.slug}`);
    assert.equal(ev.passHelps, false);
  }
  assert.equal(onePhone.singleRoomPass.length, 0);

  // Missing-field exclusion ("缺字段不推荐")
  const filtered = sanitizeCatalog([
    { slug: 'good', name: 'Good', minPlayers: 2, maxPlayers: 8, modes: ['room_code'], engine: 'E01', durationLabel: '5–10分' },
    { slug: 'no-max', name: 'No Max', minPlayers: 2, modes: ['room_code'], engine: 'E01', durationLabel: '5–10分' },
    { slug: 'no-min', name: 'No Min', maxPlayers: 8, modes: ['room_code'], engine: 'E01', durationLabel: '5–10分' },
    { slug: 'no-modes', name: 'No Modes', minPlayers: 2, maxPlayers: 8, modes: [], engine: 'E01', durationLabel: '5–10分' },
    { name: 'No Slug', minPlayers: 2, maxPlayers: 8, modes: ['room_code'], engine: 'E01', durationLabel: '5–10分' },
    { slug: 'inverted', name: 'Inverted', minPlayers: 10, maxPlayers: 4, modes: ['room_code'], engine: 'E01', durationLabel: '5–10分' },
  ]);
  assert.deepEqual(filtered.map((g) => g.slug), ['good']);

  // Host utility tool distinction
  const bracket = bySlug.get('bracket-board');
  assert.ok(bracket);
  const bracketEv = evaluateGameForPlan(bracket, { players: 16, device: 'phones_screen' });
  assert.equal(bracketEv.status, 'host_tool_only');
  assert.equal(bracketEv.passHelps, false);

  // Bounds clamping
  assert.equal(clampPlannerInput({ players: 1 }, CATALOG).players, 2);
  assert.equal(clampPlannerInput({ players: 99 }, CATALOG).players, 32);
  assert.equal(clampPlannerInput({ players: 'abc', device: 'bogus', gameSlug: 'missing' }, CATALOG).players, DEFAULT_PLANNER_INPUT.players);
  assert.equal(clampPlannerInput({ device: 'bogus' }, CATALOG).device, 'phones_screen');
  assert.equal(clampPlannerInput({ gameSlug: 'nonexistent-slug' }, CATALOG).gameSlug, '');

  // minPlayers check (2 players on Word Mole min 3)
  const wm2 = evaluateGameForPlan(bySlug.get('word-mole'), { players: 2, device: 'phones_screen' });
  assert.equal(wm2.status, 'too_few_players');
  assert.equal(wm2.passHelps, false);

  // partitionIntoRooms edge case: indivisible small room below minPlayers
  assert.equal(partitionIntoRooms(13, 7, 12).feasible, false);

  // Zero PII in plainTextSummary (anonymous seat counts only)
  const plan = buildRoomPlan({ players: 18, device: 'phones_screen', gameSlug: 'word-mole' }, CATALOG);
  assert.match(plan.plainTextSummary, /Room 1: 9 seats \(free\)/);
  assert.match(plan.plainTextSummary, /Room 2: 9 seats \(free\)/);
  assert.match(plan.plainTextSummary, /anonymous seats/i);
  assert.match(plan.plainTextSummary, /https:\/\/couchlobby\.com\/word-mole\/rules/);
});
