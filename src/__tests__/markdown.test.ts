import assert from 'node:assert/strict'
import { test } from 'node:test'
import { renderMarkdown } from '../lib/markdown.ts'

/** Rendered HTML without class attributes, which are styling only. */
const render = (source: string) => String(renderMarkdown(source)).replace(/ class="[^"]*"/g, '')

test('renders each supported block', () => {
  assert.equal(
    render('# One\n## Two\ntext\nmore\n\n- a\n- b\n\n1. x\n2. y\n\n> quoted'),
    '<h2>One</h2><h2>Two</h2><p>text\nmore</p><ul><li>a</li><li>b</li></ul><ol><li>x</li><li>y</li></ol><blockquote><p>quoted</p></blockquote>',
  )
})

test('keeps one list when blank lines separate its items', () => {
  assert.equal(render('1. a\n\n2. b\n\ntext'), '<ol><li>a</li><li>b</li></ol><p>text</p>')
})

test('renders inline formatting', () => {
  assert.equal(
    render('**bold** *soft* _also_ `a < b` [link](/contact) ![alt](/a.png)'),
    '<p><strong>bold</strong> <em>soft</em> <em>also</em> <code>a &lt; b</code> <a href="/contact">link</a> <img src="/a.png" alt="alt" loading="lazy" decoding="async"></p>',
  )
})

test('leaves ordinary punctuation alone', () => {
  assert.equal(render('2 * 3 * 4, snake_case_name and \\*stars\\*'), '<p>2 * 3 * 4, snake_case_name and *stars*</p>')
})

test('code blocks keep their content exactly and never format it', () => {
  assert.equal(render('```ts\nconst a = "**x**"\n\n  <T>\n```'), '<pre><code>const a = &quot;**x**&quot;\n\n  &lt;T&gt;\n</code></pre>')
})

test('text cannot inject HTML', () => {
  assert.equal(render('hi <script>alert(1)</script>'), '<p>hi &lt;script&gt;alert(1)&lt;/script&gt;</p>')
})

for (const [name, source] of Object.entries({
  table: '| a | b |\n|---|---|',
  component: '<Image src="/a.png" />',
  import: 'import x from "y"',
  'nested list': '- a\n  - b',
  'table right after text': 'Intro:\n| a | b |\n|---|---|',
  'table without outer pipes': 'a | b\n--|--\n1 | 2',
  'nested list right after text': 'Intro:\n  - nested',
  'rule right after text': 'Intro\n---',
  'HTML right after text': 'Intro\n<div>x</div>',
  'open fence': '```\nnever closed',
  'script link': '[x](javascript:alert(1))',
})) {
  test(`stops the build on unsupported input: ${name}`, () => {
    assert.throws(() => renderMarkdown(source), /Unsupported/)
  })
}
