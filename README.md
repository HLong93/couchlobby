# CouchLobby V11

100 original browser party games, 8 free daily puzzles, SSR hosting guides, and live multi-device WebSocket rooms powered by Cloudflare Workers & Durable Objects.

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
