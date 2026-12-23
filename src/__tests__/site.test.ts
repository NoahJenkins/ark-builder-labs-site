/** Checks on the finished site in dist/, built fresh for this run. */
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { before, test } from 'node:test'

const ROOT = path.join(import.meta.dirname, '../..')
const DIST = path.join(ROOT, 'dist')
const pages = new Map<string, string>()

before(() => {
  execFileSync(process.execPath, [path.join(ROOT, 'scripts/build.ts')], { stdio: 'pipe' })
  for (const file of fs.readdirSync(DIST, { recursive: true, encoding: 'utf8' })) {
    if (file.endsWith('.html')) pages.set(file, fs.readFileSync(path.join(DIST, file), 'utf8'))
  }
})

const matches = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((match) => match[1]!)

test('every class in the markup and client scripts has a style', () => {
  // Hooks and markers that carry no style of their own.
  const unstyled = /^(group(\/\w+)?|language-.*)$/
  const styles = fs.readdirSync(path.join(ROOT, 'src/styles')).map((file) => fs.readFileSync(path.join(ROOT, 'src/styles', file), 'utf8')).join('\n')
  const defined = new Set(matches(styles, /\.(-?(?:\\.|[\w-])+)/g).map((name) => name.replace(/\\(.)/g, '$1')))
  const scripts = fs.readdirSync(path.join(ROOT, 'src/client')).map((file) => fs.readFileSync(path.join(ROOT, 'src/client', file), 'utf8')).join('\n')
  const lists = [
    ...[...pages.values()].flatMap((page) => matches(page, /\sclass="([^"]*)"/g)),
    ...matches(scripts, /className(?: = |: )'([^']*)'/g),
  ]
  const used = new Set(lists.flatMap((list) => list.split(/\s+/)).filter(Boolean))
  assert.ok(used.size > 200, 'the class search found too little to be working')
  assert.deepEqual([...used].filter((name) => !defined.has(name) && !unstyled.test(name)), [])
})

test('every internal link and file reference resolves', () => {
  for (const [file, page] of pages) {
    const references = [...matches(page, /\s(?:href|src)="(\/[^"]*)"/g), ...matches(page, /url\((\/[^)]*)\)/g)]
    for (const reference of new Set(references)) {
      const [pathname = '', hash] = reference.split('#')
      const target = pathname === '/' ? 'index.html' : path.extname(pathname) ? pathname.slice(1) : `${pathname.slice(1)}.html`
      assert.ok(fs.existsSync(path.join(DIST, target)), `${file} links to ${reference}, which does not exist`)
      if (hash) assert.ok(pages.get(target)?.includes(`id="${hash}"`), `${file} links to ${reference}, but nothing has that id`)
    }
  }
})

test('every page has one title, one heading, a description and its own canonical URL', () => {
  const canonicals = new Set<string>()
  for (const [file, page] of pages) {
    assert.equal(matches(page, /<title>([^<]+)<\/title>/g).length, 1, file)
    assert.equal(matches(page, /(<h1[ >])/g).length, file.startsWith('blog/') ? 2 : 1, file)
    assert.equal(matches(page, /<meta name="description" content="([^"]+)"/g).length, 1, file)
    if (file === '404.html') {
      assert.match(page, /<meta name="robots" content="noindex">/)
      continue
    }
    const [canonical] = matches(page, /<link rel="canonical" href="([^"]+)"/g)
    assert.ok(canonical && !canonicals.has(canonical), file)
    canonicals.add(canonical)
  }
  const sitemap = matches(fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8'), /<loc>([^<]+)<\/loc>/g)
  assert.deepEqual(new Set(sitemap), canonicals)
})

test('client scripts are plain JavaScript', () => {
  for (const file of fs.readdirSync(path.join(DIST, 'scripts'))) {
    execFileSync(process.execPath, ['--input-type=module', '--check'], { input: fs.readFileSync(path.join(DIST, 'scripts', file)) })
  }
})
