import { html, raw, type Raw } from './html.ts'

/**
 * Converts the Markdown subset that blog posts use: headings, paragraphs,
 * flat lists, block quotes, fenced code, bold, italic, inline code, links and
 * images. Anything it recognises but cannot render stops the build, so a post
 * never publishes with broken formatting.
 */
const HEADINGS: Record<string, string> = {
  1: 'text-3xl md:text-4xl font-bold mb-6',
  2: 'text-2xl md:text-3xl font-semibold mb-4 mt-8',
  3: 'text-xl md:text-2xl font-semibold mb-3 mt-6',
}
const INLINE_CODE = 'bg-muted px-1 py-0.5 rounded text-sm'

const HEADING = /^(#{1,6})\s+(.*?)(?:\s+#+)?$/
const FENCE = /^```\s*([\w-]*)\s*$/
const BULLET = /^[-*+]\s+(.*)$/
const NUMBERED = /^\d+[.)]\s+(.*)$/
const QUOTE = /^>\s?(.*)$/
const UNSUPPORTED: readonly [RegExp, string][] = [
  [/^\||^\s*:?-+:?\s*\|[\s|:-]*$/, 'tables'],
  [/^</, 'HTML and components'],
  [/^\s+([-*+]|\d+[.)])\s/, 'nested lists'],
  [/^(\s*[-*_]){3,}\s*$/, 'horizontal rules'],
]
/** Ordinary text when it continues a paragraph. */
const UNSUPPORTED_AT_START: readonly [RegExp, string][] = [
  [/^(import|export)\s/, 'HTML and components'],
  [/^( {4}|\t)/, 'indented code (use a ``` fence)'],
]

function refuse(text: string, patterns: readonly [RegExp, string][]): void {
  const problem = patterns.find(([pattern]) => pattern.test(text))
  if (problem) throw new Error(`Unsupported Markdown (${problem[1]}) in "${text.trim()}"`)
}

function safeUrl(url: string): string {
  if (/^(https?:|mailto:|\/|#)/i.test(url)) return url
  throw new Error(`Unsupported link "${url}": use https:, mailto:, or a path that starts with "/"`)
}

const INLINE =
  /\\([\\`*_[\]()!#])|(`+)(.+?)\2(?!`)|!\[([^\]]*)\]\(([^)\s]+)\)|\[([^\]]+)\]\(([^)\s]+)\)|\*\*(?=\S)(.+?)(?<=\S)\*\*|\*(?=\S)(.+?)(?<=\S)\*|(?<!\w)_(?=\S)(.+?)(?<=\S)_(?!\w)/s

function inline(text: string): Raw {
  const match = INLINE.exec(text)
  if (!match) return html`${text}`
  const [all, escaped, , code, imageAlt, imageUrl, linkText, linkUrl, bold, star, underscore] = match
  let node: Raw
  if (escaped !== undefined) node = html`${escaped}`
  else if (code !== undefined) node = html`<code class="${INLINE_CODE}">${code.trim()}</code>`
  else if (imageUrl !== undefined) node = html`<img src="${safeUrl(imageUrl)}" alt="${imageAlt}" loading="lazy" decoding="async">`
  else if (linkUrl !== undefined) node = html`<a class="text-primary hover:underline" href="${safeUrl(linkUrl)}">${inline(linkText ?? '')}</a>`
  else if (bold !== undefined) node = html`<strong>${inline(bold)}</strong>`
  else node = html`<em>${inline(star ?? underscore ?? '')}</em>`
  return html`${text.slice(0, match.index)}${node}${inline(text.slice(match.index + all.length))}`
}

export function renderMarkdown(source: string): Raw {
  const lines = source.replaceAll('\r\n', '\n').split('\n')
  const blocks: Raw[] = []
  let at = 0

  const line = () => lines[at] ?? ''
  const startsBlock = (text: string) =>
    text.trim() === '' || [HEADING, FENCE, BULLET, NUMBERED, QUOTE].some((pattern) => pattern.test(text))

  function list(pattern: RegExp): Raw[] {
    const items: string[] = []
    while (at < lines.length) {
      const item = pattern.exec(line())
      if (item) items.push(item[1] ?? '')
      else if (/^\s+\S/.test(line()) && !UNSUPPORTED[2]![0].test(line())) items[items.length - 1] += `\n${line().trim()}`
      else if (line().trim() === '' && pattern.test(lines.slice(at).find((next) => next.trim() !== '') ?? '')) {
        // Blank lines may separate the items of one list.
      } else break
      at++
    }
    return items.map((item) => html`<li class="mb-1">${inline(item)}</li>`)
  }

  while (at < lines.length) {
    const text = line()
    if (text.trim() === '') {
      at++
      continue
    }
    refuse(text, [...UNSUPPORTED, ...UNSUPPORTED_AT_START])

    const heading = HEADING.exec(text)
    const fence = FENCE.exec(text)
    if (heading) {
      const level = heading[1]!.length
      const className = HEADINGS[level]
      // The post title is the page's only h1.
      const tag = `h${Math.max(level, 2)}`
      blocks.push(html`${raw(`<${tag}${className ? ` class="${className}"` : ''}>`)}${inline(heading[2] ?? '')}${raw(`</${tag}>`)}`)
      at++
    } else if (fence) {
      const end = lines.findIndex((candidate, index) => index > at && /^```\s*$/.test(candidate))
      if (end === -1) throw new Error('Unsupported Markdown: a ``` code fence is never closed')
      const code = `${lines.slice(at + 1, end).join('\n')}\n`
      blocks.push(html`<pre class="bg-muted p-4 rounded-lg overflow-x-auto mb-4"><code class="${fence[1] ? `language-${fence[1]}` : INLINE_CODE}">${code}</code></pre>`)
      at = end + 1
    } else if (BULLET.test(text)) {
      blocks.push(html`<ul class="mb-4 list-disc list-inside space-y-1">${list(BULLET)}</ul>`)
    } else if (NUMBERED.test(text)) {
      blocks.push(html`<ol class="mb-4 list-decimal list-inside space-y-1">${list(NUMBERED)}</ol>`)
    } else if (QUOTE.test(text)) {
      const quoted: string[] = []
      for (let quote = QUOTE.exec(line()); quote; quote = QUOTE.exec(line())) {
        quoted.push(quote[1] ?? '')
        at++
      }
      blocks.push(html`<blockquote class="border-l-4 border-primary pl-4 italic mb-4">${renderMarkdown(quoted.join('\n'))}</blockquote>`)
    } else {
      const paragraph: string[] = []
      do {
        refuse(line(), UNSUPPORTED)
        paragraph.push(line().trim())
        at++
      } while (at < lines.length && !startsBlock(line()))
      blocks.push(html`<p class="mb-4 leading-relaxed">${inline(paragraph.join('\n'))}</p>`)
    }
  }
  return html`${blocks}`
}
