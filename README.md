# CouchLobby V11

100 original browser party games, 8 free daily puzzles, SSR hosting guides, and live multi-device WebSocket rooms powered by Cloudflare Workers & Durable Objects.
> **CouchLobby V12:** JSON and HTML responses now expose the `x-couchlobby-version: 12.0.0` header.
> **CouchLobby V13:** JSON and HTML responses now expose the `x-couchlobby-version: 13.0.0` header.
> **CouchLobby V14:** JSON and HTML responses now expose the `x-couchlobby-version: 14.0.0` header.

## Deployment

CouchLobby V11 deploys to Cloudflare Workers using the existing `wrangler.toml` configuration:

- **Worker entrypoint:** `worker/index.ts`
- **Durable Objects:** The `PARTY_ROOM` binding uses the `PartyRoomDO` class for live rooms.
- **Static assets:** The `ASSETS` binding serves files from `./public`.

With Wrangler authenticated to your Cloudflare account, run these commands from the repository root to build and deploy:

```sh
npm run build
npx wrangler deploy
```
> **CouchLobby V15.0.0：** 100 款游戏真通关级排雷重构、17,394 词 PG 英文词典 `/js/data-dict.js?v=15`、扩容题库与 44 款实时联机游戏。

### Published game scripts

The live entry page loads `data-games-rounds.js` and `ui-engines-social-rounds.js`.
Edit those sources for new rounds. The previous scripts at `data-games.js?v=15`
and `ui-engines-social.js?v=17` remain available to cached pages for their
immutable cache lifetime. The shared lobby is unchanged at `lobby.js?v=17`.
