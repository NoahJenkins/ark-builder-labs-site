import { SITE_CONFIG } from '../lib/constants.ts'
import { html, raw, type Raw } from '../lib/html.ts'
import type { Page } from '../lib/page.ts'
import { footer, header, mobileMenu } from './layout.ts'

const KEYWORDS = ['web development', 'mobile development', 'cloud engineering', 'AI consulting', 'React', 'Next.js', 'Azure', 'AWS']
const CARD_IMAGE = '/opengraph-image.png'
const PRELOADED_FONTS = ['inter-v21-latin', 'poppins-v24-latin-700']

/** Same path as Vercel Web Analytics gives this project. It avoids ad-block lists. */
const ANALYTICS = '/c20b9bc376c054bf'

export interface Assets {
  /** Shared CSS plus the page's own, ready to inline. */
  css: string
  /** Theme script, ready to inline. */
  themeScript: string
  /** Public URLs of module scripts. */
  scripts: readonly string[]
  /** Vercel serves the analytics script only on its own deployments. */
  analytics: boolean
}

const absolute = (path: string) => (path === '/' ? SITE_CONFIG.url : `${SITE_CONFIG.url}${path}`)

/** Titles, search engine tags, canonical URL and social cards. */
export function metadata(page: Page): Raw {
  const title = page.title ? `${page.title} | ${SITE_CONFIG.name}` : SITE_CONFIG.name
  const basics = html`<title>${title}</title><meta name="description" content="${page.description}">`
  if (page.error) return html`${basics}<meta name="robots" content="noindex">`
  const url = absolute(page.path)
  const image = absolute(page.image ?? CARD_IMAGE)
  return html`
    ${basics}
    <meta name="author" content="${SITE_CONFIG.name}">
    <meta name="keywords" content="${KEYWORDS.join(',')}">
    <meta name="creator" content="${SITE_CONFIG.name}">
    <meta name="robots" content="index, follow">
    <meta name="googlebot" content="index, follow, max-video-preview:-1, max-image-preview:large, max-snippet:-1">
    <link rel="canonical" href="${url}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${page.description}">
    <meta property="og:url" content="${url}">
    <meta property="og:site_name" content="${SITE_CONFIG.name}">
    <meta property="og:locale" content="en_US">
    <meta property="og:image" content="${image}">
    ${page.image === undefined && html`<meta property="og:image:type" content="image/png"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="${SITE_CONFIG.name}">`}
    <meta property="og:type" content="${page.type ?? 'website'}">
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${page.description}">
    <meta name="twitter:image" content="${image}">`
}

/** Lets the browser fetch a page as soon as its link is hovered or pressed. */
const PREFETCH = JSON.stringify({
  prefetch: [{ where: { and: [{ href_matches: '/*' }, { not: { href_matches: '/api/*' } }] }, eagerness: 'moderate' }],
})

export function renderDocument(page: Page, assets: Assets): string {
  const document = html`
    <html lang="en">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        ${metadata(page)}
        <link rel="icon" href="/favicon.ico" sizes="256x256" type="image/x-icon">
        <script>${raw(assets.themeScript)}</script>
        ${PRELOADED_FONTS.map((font) => html`<link rel="preload" href="/fonts/${font}.woff2" as="font" type="font/woff2" crossorigin>`)}
        <style>${raw(assets.css)}</style>
        ${assets.scripts.map((src) => html`<script type="module" src="${src}"></script>`)}
        <script type="speculationrules">${raw(PREFETCH)}</script>
        ${assets.analytics && html`<script defer src="${ANALYTICS}/script.js" data-view-endpoint="${ANALYTICS}/view" data-event-endpoint="${ANALYTICS}/event" data-session-endpoint="${ANALYTICS}/session"></script>`}
      </head>
      <body class="min-h-screen bg-background font-sans antialiased">
        <div class="relative flex min-h-screen flex-col">
          ${header(page.path)}
          <main class="flex-1">${page.body}</main>
          ${footer()}
        </div>
        ${mobileMenu()}
      </body>
    </html>`
  return `<!doctype html>${document}\n`
}
