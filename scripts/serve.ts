/**
 * Serves dist/ the way Vercel does (clean URLs, redirects, 404 page) and runs
 * the contact function. `--dev` rebuilds when a source file changes.
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import http from 'node:http'
import path from 'node:path'
import { Readable } from 'node:stream'
import { gzipSync } from 'node:zlib'
import * as contact from '../api/contact.ts'

const ROOT = path.join(import.meta.dirname, '..')
const DIST = path.join(ROOT, 'dist')
const PORT = Number(process.env['PORT'] ?? 3000)
const ENV_FILE = path.join(ROOT, '.env.local')
if (fs.existsSync(ENV_FILE)) process.loadEnvFile(ENV_FILE)

const TYPES: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.js': 'text/javascript; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.xml': 'application/xml',
}

const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8')) as {
  rewrites: { source: string; destination: string }[]
}

function findFile(pathname: string): string | undefined {
  const rewritten = config.rewrites.find(({ source }) => source === pathname)?.destination ?? pathname
  const candidates = rewritten === '/' ? ['index.html'] : [rewritten, `${rewritten}.html`]
  return candidates
    .map((candidate) => path.join(DIST, candidate))
    .find((file) => file.startsWith(DIST + path.sep) && fs.statSync(file, { throwIfNoEntry: false })?.isFile())
}

async function runContactFunction(request: http.IncomingMessage, url: URL): Promise<Response> {
  const handler = { POST: contact.POST, OPTIONS: contact.OPTIONS }[request.method ?? '']
  if (!handler) return new Response(null, { status: 405 })
  const headers = new Headers()
  for (const [name, value] of Object.entries(request.headers)) if (value) headers.set(name, String(value))
  const body = request.method === 'POST' ? (Readable.toWeb(request) as ReadableStream) : null
  return handler(new Request(url, { method: request.method!, headers, body, duplex: 'half' } as RequestInit))
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? '/', `http://localhost:${PORT}`)
    if (url.pathname === '/api/contact') {
      const result = await runContactFunction(request, url)
      response.writeHead(result.status, Object.fromEntries(result.headers))
      response.end(Buffer.from(await result.arrayBuffer()))
      return
    }
    const pathname = decodeURIComponent(url.pathname)
    const clean = pathname.replace(/(\/index)?\.html$/, '').replace(/(?<=.)\/+$/, '') || '/'
    if (clean !== pathname && !pathname.startsWith('//')) {
      response.writeHead(308, { location: encodeURI(clean) + url.search }).end()
      return
    }
    const found = findFile(pathname)
    const file = found ?? path.join(DIST, '404.html')
    const type = TYPES[path.extname(file)] ?? 'application/octet-stream'
    const headers: http.OutgoingHttpHeaders = { 'content-type': type, 'cache-control': 'public, max-age=0, must-revalidate' }
    let body: Buffer = fs.readFileSync(file)
    if (/^text|xml|svg/.test(type) && /\bgzip\b/.test(String(request.headers['accept-encoding']))) {
      body = gzipSync(body)
      headers['content-encoding'] = 'gzip'
    }
    response.writeHead(found ? 200 : 404, headers)
    response.end(request.method === 'HEAD' ? undefined : body)
  } catch (error) {
    if (!(error instanceof URIError)) console.error(error)
    response.writeHead(error instanceof URIError ? 400 : 500).end()
  }
})

if (process.argv.includes('--dev')) {
  const rebuild = () => spawnSync(process.execPath, [path.join(ROOT, 'scripts/build.ts')], { stdio: 'inherit' })
  rebuild()
  let timer: NodeJS.Timeout | undefined
  for (const folder of ['src', 'content', 'public']) {
    fs.watch(path.join(ROOT, folder), { recursive: true }, () => {
      clearTimeout(timer)
      timer = setTimeout(rebuild, 50)
    })
  }
}

server.listen(PORT, () => console.log(`Serving http://localhost:${PORT}`))
