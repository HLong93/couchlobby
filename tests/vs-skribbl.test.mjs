import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load, origin } from '../scripts/local-worker.mjs';
import { validateRoomRoute } from '../worker/room-relay.ts';

test('/vs-skribbl/ is canonical, honest, cross-linked, and supports POST room creation', async () => {
  const redirect = await load('/vs-skribbl?source=test');
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.get('location'), origin + '/vs-skribbl/?source=test');

  const page = await load('/vs-skribbl/');
  assert.equal(page.status, 200);
  const source = await page.text();

  assert.equal((source.match(/<h1\b/gi) || []).length, 1);
  assert.match(source, /<link rel="canonical" href="https:\/\/couchlobby\.com\/vs-skribbl\/" \/>/);
  assert.match(source, /href="\/css\/compare\.css\?v=3"/);
  assert.doesNotMatch(source, /noindex/i);
  assert.doesNotMatch(source, /\?host=/);

  // Honest pricing & competitor fairness
  assert.match(source, /\$4\.99 one-time 72h Weekend Pass/);
  assert.match(source, /16 active players/);
  assert.match(source, /17–32/);
  assert.match(source, /Free private rooms, zero app download, zero account required/);
  assert.match(source, /not affiliated with, sponsored by, or endorsed by skribbl\.io/);

  // Real game & collection links
  for (const href of [
    '/quick-sketch',
    '/sketch-relay',
    '/fake-stroke',
    '/blind-canvas',
    '/word-mole',
    '/mind-dial',
    '/agent-grid',
    '/collections/one-phone-pass-and-play',
    '/vs-gartic-phone/',
    '/vs-jackbox/',
    '/pricing',
  ]) {
    assert.ok(source.includes(`href="${href}"`), `missing link ${href}`);
  }

  // Discovery across sitemap, llms.txt, home, pricing, and sibling comparison pages
  assert.match(await (await load('/')).text(), /href="\/vs-skribbl\/"/);
  assert.match(await (await load('/pricing')).text(), /href="\/vs-skribbl\/"/);
  assert.match(await (await load('/vs-jackbox/')).text(), /href="\/vs-skribbl\/"/);
  assert.match(await (await load('/vs-gartic-phone/')).text(), /href="\/vs-skribbl\/"/);
  assert.match(await (await load('/sitemap.xml')).text(), /<loc>https:\/\/couchlobby\.com\/vs-skribbl\/<\/loc>/);
  assert.match(await (await load('/llms.txt')).text(), /https:\/\/couchlobby\.com\/vs-skribbl\//);

  // POST room launch & guards
  const action = await load('/vs-skribbl/', { method: 'POST' });
  assert.equal(action.status, 303);
  assert.equal(action.headers.get('cache-control'), 'no-store');
  const route = action.headers.get('location');
  assert.match(route, /^\/\?host=[A-Z2-9]{4}$/);
  assert.ok(validateRoomRoute(route.slice(-4)));
  assert.equal((await load('/vs-skribbl/', { method: 'PUT' })).status, 405);
  assert.equal((await load('/vs-skribbl/extra')).status, 404);
});
