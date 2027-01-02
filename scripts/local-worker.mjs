// Exercise production-origin routing in process. No network, credentials or remote bindings.
import { readFile } from 'node:fs/promises'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import worker from '../worker/index.ts'

export const origin = 'https://couchlobby.com'
const root = fileURLToPath(new URL('../public/', import.meta.url))
const types = { '.html': 'text/html', '.txt': 'text/plain', '.md': 'text/markdown', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png' }
const ASSETS = {
  async fetch(request) {
    const path = new URL(request.url).pathname
    const file = resolve(root, '.' + (path === '/' ? '/index.html' : path))
    if (!file.startsWith(resolve(root) + sep)) throw new Error('Not a public asset')
    try {
      const data = await readFile(file)
      return new Response(data, { headers: { 'content-type': types[extname(file)] || 'application/octet-stream' } })
    } catch (error) {
      if (error.code === 'ENOENT') return new Response(null, { status: 404 })
      throw error
    }
  },
}

export function load(path, init, bindings = {}) {
  return worker.fetch(new Request(origin + path, init), { ASSETS, ...bindings })
}
