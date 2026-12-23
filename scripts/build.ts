/** Builds the whole site into dist/. Uses Node.js only: no packages. */
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import path from 'node:path'
import { renderDocument } from '../src/components/document.ts'
import { getBlogPosts } from '../src/lib/blog.ts'
import { SERVICES, SITE_CONFIG } from '../src/lib/constants.ts'
import type { Page } from '../src/lib/page.ts'
import { escapeXml } from '../src/lib/security.ts'
import { aboutPage } from '../src/pages/about.ts'
import { blogPage, blogPostPage } from '../src/pages/blog.ts'
import { contactPage } from '../src/pages/contact.ts'
import { homePage } from '../src/pages/home.ts'
import { notFoundPage } from '../src/pages/not-found.ts'
import { servicePage, servicesPage } from '../src/pages/services.ts'

const ROOT = path.join(import.meta.dirname, '..')
const DIST = path.join(ROOT, 'dist')
const SHARED_STYLES = ['fonts', 'base', 'utilities', 'site']

const read = (file: string) => fs.readFileSync(path.join(ROOT, file), 'utf8')

function write(file: string, content: string): void {
  const target = path.join(DIST, file)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, content)
}

/** Drops comments and layout whitespace. Our styles never put either inside a string. */
function minifyCss(css: string): string {
  return css
    .replace(/\/\*.*?\*\//gs, '')
    .replace(/\s*\n\s*/g, '')
    .replace(/ \{/g, '{')
    .replace(/;\}/g, '}')
}

function compileClientScript(name: string): string {
  return stripTypeScriptTypes(read(`src/client/${name}.ts`))
    .replace(/^\s*\/\/.*$/gm, '')
    .replace(/^\s*\/\*\*.*?\*\/$/gms, '')
    .replace(/[ \t]+$/gm, '')
    .replace(/^\s+/gm, '')
}

function build(): void {
  const started = performance.now()
  const posts = getBlogPosts()
  const pages: Page[] = [
    homePage(),
    aboutPage(),
    servicesPage(),
    blogPage(posts),
    contactPage(),
    ...SERVICES.map(servicePage),
    ...posts.map(blogPostPage),
  ]

  fs.rmSync(DIST, { recursive: true, force: true })
  fs.cpSync(path.join(ROOT, 'public'), DIST, { recursive: true })

  // A content hash in the name lets browsers keep each script for good.
  const scriptUrls = new Map<string, string>()
  const scriptUrl = (name: string) => {
    let url = scriptUrls.get(name)
    if (!url) {
      const code = compileClientScript(name)
      url = `/scripts/${name}.${createHash('sha256').update(code).digest('hex').slice(0, 10)}.js`
      write(url, code)
      scriptUrls.set(name, url)
    }
    return url
  }

  const themeScript = compileClientScript('theme')
  for (const page of [...pages, notFoundPage()]) {
    const styles = [...SHARED_STYLES, ...(page.styles ?? [])]
    write(
      page.path === '/' ? 'index.html' : `${page.path}.html`,
      renderDocument(page, {
        css: minifyCss(styles.map((name) => read(`src/styles/${name}.css`)).join('\n')),
        themeScript,
        scripts: ['site', ...(page.scripts ?? [])].map(scriptUrl),
        analytics: process.env['VERCEL'] === '1',
      }),
    )
  }

  const lastModified = new Map(posts.map((post) => [blogPostPage(post).path, `${post.publishedAt}T00:00:00.000Z`]))
  const urls = pages.map(({ path: page }) => {
    const date = lastModified.get(page)
    const location = escapeXml(page === '/' ? SITE_CONFIG.url : SITE_CONFIG.url + page)
    return `<url>\n<loc>${location}</loc>\n${date ? `<lastmod>${date}</lastmod>\n` : ''}</url>\n`
  })
  write(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('')}</urlset>\n`,
  )
  write('robots.txt', `User-Agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE_CONFIG.url}/sitemap.xml\n`)

  console.log(`Built ${pages.length + 1} pages in ${Math.round(performance.now() - started)} ms`)
}

build()
