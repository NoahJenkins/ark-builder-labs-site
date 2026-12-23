import assert from 'node:assert/strict'
import { test } from 'node:test'
import { encodePathSegment, escapeXml, toSafeJsonLd } from '../lib/security.ts'

test('encodePathSegment escapes characters that would change the path', () => {
  assert.equal(encodePathSegment('a/b?c#d e'), 'a%2Fb%3Fc%23d%20e')
})

test('escapeXml escapes every XML special character', () => {
  assert.equal(escapeXml(`<a href="x">'&'</a>`), '&lt;a href=&quot;x&quot;&gt;&apos;&amp;&apos;&lt;/a&gt;')
})

test('toSafeJsonLd cannot close a script tag', () => {
  const result = toSafeJsonLd({ text: '<script>&</script>', line: 'before after done' })
  assert.equal(result, '{"text":"\\u003cscript\\u003e\\u0026\\u003c/script\\u003e","line":"before\\u2028after\\u2029done"}')
})
