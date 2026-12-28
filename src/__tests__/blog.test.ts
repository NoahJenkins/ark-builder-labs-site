import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { formatDate, getBlogPosts, parsePost } from '../lib/blog.ts'

const post = (fields: Record<string, string>, body = 'Body') => {
  const defaults = { title: '"Title"', excerpt: '"Excerpt"', category: '"General"', publishedAt: '"2025-01-02"' }
  const lines = Object.entries({ ...defaults, ...fields }).map(([key, value]) => `${key}: ${value}`)
  return `---\n${lines.join('\n')}\n---\n\n${body}`
}

test('reads quoted, plain and boolean front matter, and ignores comments', () => {
  const parsed = parsePost('my-post', post({ title: '"Say \\"hi\\": #1"', category: "'It''s'  # note", readTime: '3 min read', featured: 'true' }))
  assert.equal(parsed.title, 'Say "hi": #1')
  assert.equal(parsed.category, "It's")
  assert.equal(parsed.readTime, '3 min read')
  assert.equal(parsed.featured, true)
  assert.equal(parsed.content.trim(), 'Body')
})

test('keeps a # that is part of a plain value', () => {
  const parsed = parsePost('my-post', post({ title: 'C# tips', excerpt: 'Issue #12 fixed # a note' }))
  assert.equal(parsed.title, 'C# tips')
  assert.equal(parsed.excerpt, 'Issue #12 fixed')
})

test('fills in the optional fields', () => {
  const parsed = parsePost('my-post', post({}))
  assert.equal(parsed.readTime, '5 min read')
  assert.equal(parsed.featured, false)
  assert.equal(parsed.image, undefined)
})

for (const [name, slug, source, message] of [
  ['a missing title', 'a', post({ title: '""' }), /"title" is required/],
  ['an impossible date', 'a', post({ publishedAt: '"2025-02-30"' }), /real YYYY-MM-DD date/],
  ['an unsafe file name', '../a', post({}), /file name becomes the URL/],
] as const) {
  test(`stops the build on ${name}`, () => {
    assert.throws(() => parsePost(slug, source), message)
  })
}

test('lists posts newest first and names the file in errors', (t) => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'blog-'))
  t.after(() => fs.rmSync(directory, { recursive: true }))
  fs.writeFileSync(path.join(directory, 'old.mdx'), post({ publishedAt: '"2024-01-01"' }))
  fs.writeFileSync(path.join(directory, 'new.mdx'), post({ publishedAt: '"2025-01-01"' }))
  fs.writeFileSync(path.join(directory, 'README.md'), 'Not a post')
  assert.deepEqual(getBlogPosts(directory).map(({ slug }) => slug), ['new', 'old'])

  fs.writeFileSync(path.join(directory, 'broken.mdx'), 'oops')
  assert.throws(() => getBlogPosts(directory), /broken\.mdx: front matter is missing/)
})

test('shows the publish date as written, whatever the time zone', () => {
  assert.equal(formatDate('2025-09-30'), '9/30/2025')
})
