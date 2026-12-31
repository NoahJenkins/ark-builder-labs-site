/** Blog pages rendered from fixture posts, so every card is covered whatever content/blog holds. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import type { BlogPost } from '../lib/blog.ts'
import { blogPage, blogPostPage } from '../pages/blog.ts'

const withImage: BlogPost = {
  slug: 'edge-caching',
  title: 'Edge caching',
  excerpt: 'Serve pages close to readers.',
  category: 'Cloud',
  publishedAt: '2025-03-04',
  readTime: '4 min read',
  featured: false,
  image: '/assets/images/blog/welcome-to-our-blog.png',
  content: 'Caching body',
}
const featured: BlogPost = {
  slug: 'small-models',
  title: 'Small models',
  excerpt: 'When a small model is enough.',
  category: 'AI',
  publishedAt: '2025-02-03',
  readTime: '7 min read',
  featured: true,
  content: '## Why small\n\nThey are **fast**.\n\n- Cheap\n- Local',
}
const withoutImage: BlogPost = {
  slug: 'cost-alerts',
  title: 'Cost alerts',
  excerpt: 'Find a surprise bill early.',
  category: 'Cloud',
  publishedAt: '2025-01-02',
  readTime: '2 min read',
  featured: false,
  content: 'Alerts body',
}
// The featured post is not the newest, so only the page itself can put it first.
const posts = [withImage, featured, withoutImage]

/**
 * The markup that a browser shows. Comments, and elements whose content it does not show, are dropped with
 * everything in them. Nothing on these pages starts out hidden, so a hidden or inert element is an error.
 */
function live(markup: string): string {
  const shown = markup.replace(/<!--.*?(?:--!?>|$)|<(template|script|style|noscript|textarea)(?=[\s>]).*?(?:<\/\1\s*>|$)/gis, '')
  for (const [tag] of shown.matchAll(/<[a-z](?:"[^"]*"|[^">])*>/gi)) {
    assert.doesNotMatch(tag.replace(/"[^"]*"/g, ''), /\s(hidden|inert)(?=[\s=>])/i, 'an element is hidden')
  }
  return shown
}

interface Element {
  attributes: Record<string, string>
  /** What is between its tags, nested markup included. */
  inner: string
  /** The same without any tags. */
  text: string
}

/** Every element of one kind, in page order. A repeated attribute is an error, because browsers silently use only the first. */
function elements(markup: string, name: string): Element[] {
  const opening = new RegExp(`<${name}(?=[\\s>])((?:"[^"]*"|[^">])*)>`, 'g')
  return [...markup.matchAll(opening)].map((match) => {
    const attributes: Record<string, string> = {}
    for (const [, key = '', value = ''] of match[1]!.matchAll(/([^\s=]+)(?:="([^"]*)")?/g)) {
      assert.ok(!Object.hasOwn(attributes, key.toLowerCase()), `<${name}> repeats its ${key} attribute`)
      attributes[key.toLowerCase()] = value
    }
    if (name === 'img') return { attributes, inner: '', text: '' }

    const rest = markup.slice(match.index + match[0].length)
    let depth = 1
    for (const tag of rest.matchAll(new RegExp(`<(/?)${name}(?=[\\s>])`, 'g'))) {
      depth += tag[1] === '/' ? -1 : 1
      if (depth === 0) {
        const inner = rest.slice(0, tag.index)
        return { attributes, inner, text: inner.replace(/<[^>]*>/g, '') }
      }
    }
    throw new Error(`a <${name}> is never closed`)
  })
}

const texts = (markup: string, name: string) => elements(markup, name).map(({ text }) => text)
const links = (markup: string) => elements(markup, 'a').map(({ attributes, text }) => [attributes['href'], text])
const cards = (markup: string) => elements(markup, 'div').filter(({ attributes }) => attributes['data-category'] !== undefined)
const titles = (card: Element) => [...texts(card.inner, 'h2'), ...texts(card.inner, 'h3')]

test('the checks below refuse a repeated attribute, which could hide a wrong link', () => {
  assert.throws(() => links('<a href="/wrong" href="/blog/right">Read</a>'), /<a> repeats its href attribute/)
  assert.deepEqual(links('<a class="link" href="/blog/right"><span>Read</span></a>'), [['/blog/right', 'Read']])
})

test('the checks below ignore markup that a browser does not show', () => {
  const link = '<a href="/blog/right">Read</a>'
  for (const dead of [`<!-- ${link} -->`, `<!--\n${link}\n-->`, `<!-- ${link}`, `<template>${link}</template>`, `<noscript>${link}</noscript>`]) {
    assert.deepEqual(links(live(`<p>Before</p>${dead}`)), [], dead)
  }
  assert.deepEqual(links(live(`<!-- one -->${link}<!-- two -->`)), [['/blog/right', 'Read']])
  assert.throws(() => live(`<div class="p-6" hidden>${link}</div>`), /an element is hidden/)
  assert.doesNotThrow(() => live('<svg aria-hidden="true" class="a hidden b"></svg>'))
})

const blogMarkup = (published: readonly BlogPost[]) => live(blogPage(published).body.value)

test('shows the featured post first and the other posts in the card grid', () => {
  const page = blogMarkup(posts)
  assert.deepEqual(cards(page).map(titles), [['Small models'], ['Edge caching'], ['Cost alerts']])

  const grids = elements(page, 'div').filter(({ attributes }) => attributes['class']?.split(' ').includes('lg:grid-cols-3'))
  assert.equal(grids.length, 1)
  assert.deepEqual(cards(grids[0]!.inner).map(titles), [['Edge caching'], ['Cost alerts']])
})

for (const [post, date, linkText] of [
  [featured, '2/3/2025', 'Read More'],
  [withImage, '3/4/2025', 'Read'],
  [withoutImage, '1/2/2025', 'Read'],
] as const) {
  test(`the "${post.title}" card shows its own details, category and link`, () => {
    const card = cards(blogMarkup(posts)).find((candidate) => titles(candidate).includes(post.title))
    assert.ok(card)
    assert.equal(card.attributes['data-category'], post.category)
    assert.deepEqual(links(card.inner), [[`/blog/${post.slug}`, linkText]])
    assert.deepEqual(texts(card.inner, 'p'), [post.excerpt])
    assert.deepEqual(texts(card.inner, 'span').slice(0, 2), [date, post.readTime])
  })
}

// The fixture image and its WebP copies, as they really are in public/.
const IMAGE_FOLDER = '/assets/images/blog'
const imageUrls = fs
  .readdirSync(path.join(import.meta.dirname, '../../public', IMAGE_FOLDER))
  .filter((file) => /^welcome-to-our-blog(\.png|-\d+\.webp)$/.test(file))
  .map((file) => `${IMAGE_FOLDER}/${file}`)

for (const [kind, isFeatured, icon] of [['featured', true, '📝'], ['grid', false, '📄']] as const) {
  test(`a ${kind} card shows its image, or the fallback icon without one`, () => {
    const [illustrated] = cards(blogMarkup([{ ...withImage, featured: isFeatured }]))
    assert.ok(illustrated)
    const images = elements(illustrated.inner, 'img').map(({ attributes }) => attributes)
    assert.deepEqual(images.map(({ alt }) => alt), ['Edge caching'])
    const { src, srcset } = images[0]!
    assert.ok(src && srcset)
    const urls = [src, ...srcset.split(', ').map((entry) => entry.split(' ')[0]!)]
    assert.deepEqual(urls.filter((url) => !imageUrls.includes(url)), [])
    assert.ok(!illustrated.text.includes(icon))

    const [plain] = cards(blogMarkup([{ ...withoutImage, featured: isFeatured }]))
    assert.ok(plain)
    assert.deepEqual(elements(plain.inner, 'img'), [])
    assert.ok(texts(plain.inner, 'div').includes(icon))
  })
}

test('the category buttons are All, then each category once', () => {
  const buttons = elements(blogMarkup(posts), 'button').map(({ attributes, text }) => [attributes['data-filter'], text])
  assert.deepEqual(buttons, [['All', 'All'], ['Cloud', 'Cloud'], ['AI', 'AI']])
})

test('says Coming Soon when there are no posts', () => {
  const page = blogMarkup([])
  assert.deepEqual(texts(page, 'h3'), ['Coming Soon'])
  assert.doesNotMatch(page, /data-category|data-filter/)
  assert.doesNotMatch(blogMarkup(posts), /Coming Soon/)
})

test('a post page shows its heading, Markdown body and a link back to the blog', () => {
  const page = blogPostPage(featured)
  const markup = live(page.body.value)
  assert.equal(page.path, '/blog/small-models')
  assert.deepEqual(texts(markup, 'h1'), ['Small models'])
  assert.match(markup, /<h2[^>]*>Why small<\/h2><p[^>]*>They are <strong>fast<\/strong>\.<\/p><ul[^>]*><li[^>]*>Cheap<\/li><li[^>]*>Local<\/li><\/ul>/)
  assert.deepEqual(links(markup), [['/blog', 'Back to Blog']])
})
