import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load, origin } from '../scripts/local-worker.mjs';
import { validateRoomRoute } from '../worker/room-relay.ts';
import { GAMES_REGISTRY } from '../src/data/games-registry.ts';
import { DEFAULT_PIVOT_INPUT, recommendPivotPlan } from '../public/js/vs-gartic-pivot.js';

const gamesBySlug = new Map(GAMES_REGISTRY.map((g) => [g.slug, g]));

test('/vs-gartic-phone/ is discoverable, canonical, Battlecard-12 accurate, and offers a deliberate POST host action', async () => {
  const redirect = await load('/vs-gartic-phone?source=test');
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get('location'), origin + '/vs-gartic-phone/?source=test');

  const page = await load('/vs-gartic-phone/');
  assert.equal(page.status, 200);
  const source = await page.text();

  // Single H1, canonical, stylesheet, module script, version stamp
  assert.equal((source.match(/<h1\b/gi) || []).length, 1);
  assert.match(source, /<link rel="canonical" href="https:\/\/couchlobby\.com\/vs-gartic-phone\/" \/>/);
  assert.match(source, /href="\/css\/compare\.css\?v=2"/);
  assert.match(source, /<script type="module" src="\/js\/vs-gartic-phone\.js\?v=1"><\/script>/);
  assert.match(source, /<html\b[^>]*data-shipsite-version-id="ver_cl_b2"/);
  assert.doesNotMatch(source, /noindex/i);

  // Deliberate POST host action (no ?host= in cached HTML)
  assert.match(source, /<form [^>]*action="\/vs-gartic-phone\/" method="post">/);
  assert.match(source, /<button [^>]*type="submit">Start a free room/);
  assert.doesNotMatch(source, /\?host=/);
  assert.match(source, /href="\/pricing">See host pricing/);

  // Battlecard 12 truth boundaries & current pricing
  assert.match(source, /\$4\.99/);
  assert.match(source, /72 hours/);
  assert.match(source, /one-time, no renewal/i);
  assert.match(source, /not affiliated with/i);
  assert.match(source, /Gartic Phone only/i);
  assert.match(source, /do not promise automatic room migration/i);
  assert.match(source, /bypass age/i);
  assert.match(source, /four hours of inactivity/i);
  assert.match(source, /2-Round Party Pivot Picker/);
  assert.match(source, /href="\/sketch-relay"/);
  assert.match(source, /href="\/quick-sketch"/);
  assert.match(source, /href="\/word-mole"/);
  assert.match(source, /href="\/mind-dial"/);
  assert.match(source, /href="\/collections\/one-phone-pass-and-play"/);

  // Internal link discovery
  assert.match(await (await load('/')).text(), /href="\/vs-gartic-phone\/"/);
  assert.match(await (await load('/pricing')).text(), /href="\/vs-gartic-phone\/"/);
  assert.match(await (await load('/pricing')).text(), /href="\/vs-jackbox\/">Compare CouchLobby and Jackbox/);
  assert.match(await (await load('/vs-jackbox/')).text(), /href="\/vs-gartic-phone\/"/);
  assert.match(await (await load('/sitemap.xml')).text(), /<loc>https:\/\/couchlobby\.com\/vs-gartic-phone\/<\/loc>/);
  assert.match(await (await load('/llms.txt')).text(), /https:\/\/couchlobby\.com\/vs-gartic-phone\//);

  // Static assets resolve cleanly
  assert.equal((await load('/css/compare.css?v=2')).status, 200);
  assert.equal((await load('/js/vs-gartic-phone.js?v=1')).status, 200);
  assert.equal((await load('/js/vs-gartic-pivot.js')).status, 200);

  // POST redirects to a valid generated room and records funnel event
  const points = [];
  const SITE_FUNNEL = { writeDataPoint: (p) => points.push(p) };
  const action = await load('/vs-gartic-phone/', { method: 'POST' }, { SITE_FUNNEL });
  assert.equal(action.status, 303);
  assert.equal(action.headers.get('cache-control'), 'no-store');
  const route = action.headers.get('location');
  assert.match(route, /^\/\?host=[A-Z2-9]{4}$/);
  assert.ok(validateRoomRoute(route.slice(-4)));
  assert.equal((await load(route)).status, 200);
  assert.equal(points.at(-1)?.blobs?.[1], '/vs-gartic-phone/');

  // Method & subpath guards
  assert.equal((await load('/vs-gartic-phone/', { method: 'PUT' })).status, 405);
  assert.equal((await load('/vs-gartic-phone/extra')).status, 404);
});

test('2-Round Party Pivot Picker covers 2–32 players, clamps bounds, and stays faithful to registry caps', () => {
  // Default 6-player mixed pivot matches Battlecard 12 recommendation
  const def = recommendPivotPlan(DEFAULT_PIVOT_INPUT);
  assert.equal(def.round1.slug, 'sketch-relay');
  assert.equal(def.round2.slug, 'word-mole');
  assert.match(def.roomBadge, /16 active players/);
  assert.match(def.switchNote, /do not promise automatic room migration/i);

  // Clamping out-of-range values
  assert.equal(recommendPivotPlan({ players: 1 }).input.players, 2);
  assert.equal(recommendPivotPlan({ players: 99 }).input.players, 32);
  assert.equal(recommendPivotPlan({ players: 'bad' }).input.players, 6);

  const counts = [2, 3, 4, 6, 10, 12, 13, 16, 17, 20, 21, 32];
  const mixes = ['mixed', 'drawers', 'no-drawing'];
  const phoneModes = ['multiple', 'one'];

  for (const players of counts) {
    for (const groupMix of mixes) {
      for (const phones of phoneModes) {
        const plan = recommendPivotPlan({ players, groupMix, phones });
        for (const round of [plan.round1, plan.round2]) {
          const game = gamesBySlug.get(round.slug);
          assert.ok(game, `Missing game in registry: ${round.slug}`);
          assert.equal(round.name, game.name, `Title mismatch for ${round.slug}`);
          assert.ok(
            players >= game.minPlayers,
            `Recommended ${round.slug} (min ${game.minPlayers}) for ${players} players (${groupMix}, ${phones})`
          );
          if (phones === 'one') {
            if (players <= 20) {
              assert.ok(
                game.modes.includes('pass_and_play'),
                `One-phone recommendation ${round.slug} lacks pass_and_play (${players}, ${groupMix})`
              );
            } else {
              assert.ok(
                game.modes.includes('pass_and_play') || game.modes.includes('host_tool'),
                `One-phone >20 recommendation ${round.slug} must be pass_and_play or host_tool`
              );
            }
          }
        }
        assert.match(plan.switchNote, /do not promise automatic room migration/i);
        if (phones === 'one') {
          assert.equal(plan.secondaryLink.href, '/collections/one-phone-pass-and-play');
          if (players > 20) assert.match(plan.capNote, /past 20 people/i);
        } else if (players >= 17) {
          assert.match(plan.roomBadge, /\$4\.99/);
          assert.match(plan.roomBadge, /72 hours/);
          assert.equal(plan.secondaryLink.href, '/pricing');
        } else {
          assert.match(plan.roomBadge, /1 free live room/i);
        }
        if (players >= 13 && groupMix !== 'no-drawing' && phones === 'multiple') {
          assert.match(plan.capNote, /cap at 12 players/i);
        }
      }
    }
  }
});
