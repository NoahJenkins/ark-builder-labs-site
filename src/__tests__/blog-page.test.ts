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

const matches = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map((match) => match[1]!)

/** Every whole <div>, nested content included, whose opening tag matches. */
function divs(text: string, opening: RegExp): string[] {
  return [...text.matchAll(/<div\b[^>]*>/g)].filter(([tag]) => opening.test(tag)).map(({ index }) => {
    let depth = 0
    for (const tag of text.slice(index).matchAll(/<div\b|<\/div>/g)) {
      depth += tag[0] === '</div>' ? -1 : 1
      if (depth === 0) return text.slice(index, index + tag.index + tag[0].length)
    }
    throw new Error('a <div> is never closed')
  })
}

/** Every whole link as its destination and its text. An href on any other element is not a link. */
const links = (text: string) =>
  [...text.matchAll(/<a\b[^>]*\shref="([^"]*)"[^>]*>(.*?)<\/a>/gs)].map(([, href, content]) => [href, content!.replace(/<[^>]*>/g, '')])

const cards = (text: string) => divs(text, /\sdata-category="/)
const titles = (text: string) => matches(text, /<h[23][^>]*>([^<]*)<\/h[23]>/g)

test('shows the featured post first and the other posts in the card grid', () => {
  const page = blogPage(posts).body.value
  assert.deepEqual(cards(page).map(titles), [['Small models'], ['Edge caching'], ['Cost alerts']])

  const grids = divs(page, /class="grid [^"]*\blg:grid-cols-3\b/)
  assert.equal(grids.length, 1)
  assert.deepEqual(cards(grids[0]!).map(titles), [['Edge caching'], ['Cost alerts']])
})

for (const [post, date, linkText] of [
  [featured, '2/3/2025', 'Read More'],
  [withImage, '3/4/2025', 'Read'],
  [withoutImage, '1/2/2025', 'Read'],
] as const) {
  test(`the "${post.title}" card shows its own details, category and link`, () => {
    const card = cards(blogPage(posts).body.value).find((candidate) => titles(candidate).includes(post.title))
    assert.ok(card)
    assert.deepEqual(links(card), [[`/blog/${post.slug}`, linkText]])
    assert.deepEqual(matches(card, /<p[^>]*>([^<]*)<\/p>/g), [post.excerpt])
    assert.deepEqual(matches(card, /<span>([^<]*)<\/span>/g).slice(0, 2), [date, post.readTime])
    assert.deepEqual(matches(card, /\sdata-category="([^"]*)"/g), [post.category])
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
    const [illustrated = ''] = cards(blogPage([{ ...withImage, featured: isFeatured }]).body.value)
    const images = matches(illustrated, /(<img\b[^>]*>)/g)
    assert.equal(images.length, 1)
    assert.deepEqual(matches(images[0]!, /\salt="([^"]*)"/g), ['Edge caching'])
    const sources = matches(images[0]!, /\ssrc="([^"]*)"/g)
    assert.equal(sources.length, 1)
    const candidates = matches(images[0]!, /\ssrcset="([^"]*)"/g).flatMap((srcset) => srcset.split(', ').map((entry) => entry.split(' ')[0]!))
    assert.deepEqual([...sources, ...candidates].filter((url) => !imageUrls.includes(url)), [])
    assert.ok(!illustrated.includes(icon))

    const [plain = ''] = cards(blogPage([{ ...withoutImage, featured: isFeatured }]).body.value)
    assert.doesNotMatch(plain, /<img/)
    assert.ok(plain.includes(`>${icon}</div>`))
  })
}

test('the category buttons are All, then each category once', () => {
  const buttons = [...blogPage(posts).body.value.matchAll(/<button[^>]*\sdata-filter="([^"]*)"[^>]*>([^<]*)<\/button>/g)]
  assert.deepEqual(buttons.map(([, filter, label]) => [filter, label]), [['All', 'All'], ['Cloud', 'Cloud'], ['AI', 'AI']])
})

test('says Coming Soon when there are no posts', () => {
  const page = blogPage([]).body.value
  assert.match(page, /<h3[^>]*>Coming Soon<\/h3>/)
  assert.doesNotMatch(page, /data-category|data-filter/)
  assert.doesNotMatch(blogPage(posts).body.value, /Coming Soon/)
})

test('a post page shows its heading, Markdown body and a link back to the blog', () => {
  const page = blogPostPage(featured)
  assert.equal(page.path, '/blog/small-models')
  assert.deepEqual(matches(page.body.value, /<h1[^>]*>([^<]*)<\/h1>/g), ['Small models'])
  assert.match(page.body.value, /<h2[^>]*>Why small<\/h2><p[^>]*>They are <strong>fast<\/strong>\.<\/p><ul[^>]*><li[^>]*>Cheap<\/li><li[^>]*>Local<\/li><\/ul>/)
  assert.deepEqual(links(page.body.value), [['/blog', 'Back to Blog']])
})
