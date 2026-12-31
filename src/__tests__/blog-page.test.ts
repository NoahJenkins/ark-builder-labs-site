/** Blog pages rendered from fixture posts, so every card is covered whatever content/blog holds. */
import assert from 'node:assert/strict'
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

const GRID = '<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">'

const blogMarkup = (published: readonly BlogPost[]) => blogPage(published).body.value
/** The page cut at the start of each card, without what comes before the first one. */
const cards = (published: readonly BlogPost[]) => blogMarkup(published).split(/(?=<div [^>]*data-category=)/).slice(1)
/** Every opening tag of one kind, exactly as written. */
const tags = (markup: string, name: string) => markup.match(new RegExp(`<${name}\\b[^>]*>`, 'g')) ?? []

test('shows the featured post first and the other posts in the card grid', () => {
  const [first, second, third, ...more] = cards(posts)
  assert.ok(first?.includes('>Small models</h2>'))
  assert.ok(second?.includes('>Edge caching</h3>'))
  assert.ok(third?.includes('>Cost alerts</h3>'))
  assert.deepEqual(more, [])

  // One grid, which opens after the featured card and is still open after the second card closes.
  assert.equal(blogMarkup(posts).split(GRID).length, 2)
  assert.ok(first?.endsWith(GRID))
  assert.ok(second?.endsWith(`</a>${'</div>'.repeat(5)}`))
})

const featuredLink = '<a href="/blog/small-models" class="inline-flex items-center space-x-2 text-primary hover:underline font-medium group">'
const gridLink = (slug: string) => `<a href="/blog/${slug}" class="text-primary hover:underline text-sm font-medium group/link">`

for (const [index, name, opening, link, details] of [
  [0, 'featured', '<div class="mb-16" data-category="AI">', featuredLink, ['>Small models</h2>', '>When a small model is enough.</p>', '<span>2/3/2025</span>', '<span>7 min read</span>', '<span>Read More</span>']],
  [1, 'first grid', '<div data-category="Cloud">', gridLink('edge-caching'), ['>Edge caching</h3>', '>Serve pages close to readers.</p>', '<span>3/4/2025</span>', '<span>4 min read</span>', '<span>Read</span>']],
  [2, 'second grid', '<div data-category="Cloud">', gridLink('cost-alerts'), ['>Cost alerts</h3>', '>Find a surprise bill early.</p>', '<span>1/2/2025</span>', '<span>2 min read</span>', '<span>Read</span>']],
] as const) {
  test(`the ${name} card has its own category, link, title, excerpt, date and read time`, () => {
    const card = cards(posts)[index]!
    assert.ok(card.startsWith(opening))
    assert.deepEqual(tags(card, 'a'), [link])
    for (const detail of details) assert.ok(card.includes(detail), `${detail} is missing`)
  })
}

// The WebP copies of the fixture image that are in public/, narrowest first. The widest is the fallback.
const IMAGE = '/assets/images/blog/welcome-to-our-blog'
const imageTag = (sizes: string, loading: string) =>
  `<img alt="Edge caching" src="${IMAGE}-1024.webp" srcset="${IMAGE}-384.webp 384w, ${IMAGE}-640.webp 640w, ${IMAGE}-750.webp 750w, ${IMAGE}-828.webp 828w, ${IMAGE}-1024.webp 1024w" sizes="${sizes}" ${loading} decoding="async" class="absolute inset-0 w-full h-full object-cover">`

for (const [name, isFeatured, img, fallback] of [
  ['featured', true, imageTag('(max-width: 1024px) 100vw, 50vw', 'fetchpriority="high"'), '<div class="text-4xl">📝</div>'],
  ['grid', false, imageTag('(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw', 'loading="lazy"'), '<div class="text-2xl">📄</div>'],
] as const) {
  test(`a ${name} card shows its image, or the fallback icon without one`, () => {
    const [illustrated] = cards([{ ...withImage, featured: isFeatured }])
    assert.deepEqual(tags(illustrated!, 'img'), [img])
    assert.ok(!illustrated!.includes(fallback))

    const [plain] = cards([{ ...withoutImage, featured: isFeatured }])
    assert.deepEqual(tags(plain!, 'img'), [])
    assert.ok(plain!.includes(fallback))
  })
}

test('the category buttons are All, then each category once', () => {
  const buttons = [...blogMarkup(posts).matchAll(/<button type="button" data-filter="([^"]*)"[^>]*>([^<]*)<\/button>/g)]
  assert.deepEqual(buttons.map(([, filter, label]) => [filter, label]), [['All', 'All'], ['Cloud', 'Cloud'], ['AI', 'AI']])
  assert.equal(tags(blogMarkup(posts), 'button').length, 3)
})

test('says Coming Soon when there are no posts', () => {
  const page = blogMarkup([])
  assert.ok(page.includes('<h3 class="text-2xl font-semibold mb-4">Coming Soon</h3>'))
  assert.doesNotMatch(page, /data-category|data-filter/)
  assert.ok(!blogMarkup(posts).includes('Coming Soon'))
})

test('a post page shows its heading, Markdown body and a link back to the blog', () => {
  const page = blogPostPage(featured)
  const markup = page.body.value
  assert.equal(page.path, '/blog/small-models')
  assert.ok(markup.includes('<h1 class="text-4xl md:text-6xl font-bold mb-6">Small models</h1>'))
  assert.match(markup, /<h2[^>]*>Why small<\/h2><p[^>]*>They are <strong>fast<\/strong>\.<\/p><ul[^>]*><li[^>]*>Cheap<\/li><li[^>]*>Local<\/li><\/ul>/)
  assert.deepEqual(tags(markup, 'a'), ['<a href="/blog" class="inline-flex items-center space-x-2 text-muted-foreground hover:text-primary transition-colors mb-8">'])
  assert.ok(markup.includes('<span>Back to Blog</span></a>'))
})
