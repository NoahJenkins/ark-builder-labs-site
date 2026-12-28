import fs from 'node:fs'
import path from 'node:path'

export interface BlogPost {
  slug: string
  title: string
  excerpt: string
  category: string
  /** YYYY-MM-DD */
  publishedAt: string
  readTime: string
  featured: boolean
  image?: string
  /** Markdown body, without front matter. */
  content: string
}

const POSTS_DIR = path.join(import.meta.dirname, '../../content/blog')

type FrontMatter = Record<string, string | boolean>

/** Reads `key: value` front matter. Values are quoted text, plain text, or true/false. A comment needs a space on both sides of its #. */
export function parseFrontMatter(source: string): { data: FrontMatter; content: string } {
  const match = /^---\r?\n(.*?)\r?\n---\r?\n?(.*)$/s.exec(source)
  if (!match) throw new Error('front matter is missing: the file must start with a "---" block')
  const data: FrontMatter = {}
  for (const line of match[1]!.split(/\r?\n/)) {
    if (/^\s*(#.*)?$/.test(line)) continue
    const entry = /^(\w+):\s*(?:"((?:[^"\\]|\\.)*)"|'((?:[^']|'')*)'|([^"']*?))(?:\s+#(?:\s.*)?)?\s*$/.exec(line)
    if (!entry) throw new Error(`cannot read front matter line: ${line}`)
    const [, key, double, single, plain] = entry
    if (double !== undefined) data[key!] = double.replace(/\\(["\\])/g, '$1')
    else if (single !== undefined) data[key!] = single.replaceAll("''", "'")
    else data[key!] = plain === 'true' ? true : plain === 'false' ? false : plain!
  }
  return { data, content: match[2]! }
}

export function parsePost(slug: string, source: string): BlogPost {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    throw new Error('the file name becomes the URL: use lowercase letters, digits and single hyphens')
  }
  const { data, content } = parseFrontMatter(source)
  const text = (key: string, fallback?: string): string => {
    const value = data[key] ?? fallback
    if (typeof value !== 'string' || value === '') throw new Error(`"${key}" is required`)
    return value
  }
  const publishedAt = text('publishedAt')
  const date = new Date(`${publishedAt}T00:00:00Z`)
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== publishedAt) {
    throw new Error(`"publishedAt" must be a real YYYY-MM-DD date, not "${publishedAt}"`)
  }
  return {
    slug,
    title: text('title'),
    excerpt: text('excerpt'),
    category: text('category'),
    publishedAt,
    readTime: text('readTime', '5 min read'),
    featured: data['featured'] === true,
    ...(data['image'] !== undefined && { image: text('image') }),
    content,
  }
}

/** Every published post, newest first. */
export function getBlogPosts(directory = POSTS_DIR): BlogPost[] {
  return fs
    .readdirSync(directory)
    .filter((file) => file.endsWith('.mdx'))
    .map((file) => {
      try {
        return parsePost(path.basename(file, '.mdx'), fs.readFileSync(path.join(directory, file), 'utf8'))
      } catch (error) {
        throw new Error(`${file}: ${(error as Error).message}`, { cause: error })
      }
    })
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
}

/** M/D/YYYY. A publish date has no time zone, so it must not shift with one. */
export function formatDate(publishedAt: string): string {
  return new Date(publishedAt).toLocaleDateString('en-US', { timeZone: 'UTC' })
}
