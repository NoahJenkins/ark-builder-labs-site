import assert from 'node:assert/strict'
import { test } from 'node:test'
import { html, raw } from '../lib/html.ts'

test('interpolated text is escaped, in content and in attributes', () => {
  const hostile = `"><script>alert('x')</script>&`
  assert.equal(
    String(html`<p title="${hostile}">${hostile}</p>`),
    '<p title="&quot;&gt;&lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt;&amp;">&quot;&gt;&lt;script&gt;alert(&#39;x&#39;)&lt;/script&gt;&amp;</p>',
  )
})

test('nested templates, raw HTML and lists are not escaped twice', () => {
  assert.equal(String(html`<ul>${['a&b', 'c'].map((item) => html`<li>${item}</li>`)}</ul>${raw('<hr>')}`), '<ul><li>a&amp;b</li><li>c</li></ul><hr>')
})

test('false, null and undefined render nothing, and zero renders', () => {
  assert.equal(String(html`[${false}${null}${undefined}${0}]`), '[0]')
})

test('template indentation adds no gap between tags and one space inside text', () => {
  assert.equal(
    String(html`
      <p>
        One
        two <b>three</b>
        <i>four</i>
      </p>
    `),
    '<p>One two <b>three</b><i>four</i></p>',
  )
})
