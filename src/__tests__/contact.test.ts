import assert from 'node:assert/strict'
import { afterEach, beforeEach, mock, test } from 'node:test'
import { OPTIONS, POST, validate } from '../../api/contact.ts'

const VALID = { name: "Mary-Jane O'Neil", email: 'Mary@Example.com', company: 'Acme', service: 'web-mobile', message: 'Hello there' }

let nextIp = 0
const send = (body: unknown, ip = `10.0.0.${nextIp++}`) =>
  POST(new Request('http://localhost/api/contact', { method: 'POST', headers: { 'x-forwarded-for': ip }, body: typeof body === 'string' ? body : JSON.stringify(body) }))

const formspree = mock.fn<typeof fetch>()
const log = mock.fn<typeof console.log>()

beforeEach(() => {
  formspree.mock.resetCalls()
  formspree.mock.mockImplementation(async () => Response.json({ ok: true }))
  log.mock.resetCalls()
  mock.method(globalThis, 'fetch', formspree)
  mock.method(console, 'log', log)
  mock.method(console, 'error', () => {})
})
afterEach(() => mock.restoreAll())

const issues = (input: unknown) => {
  const result = validate(input)
  return 'issues' in result ? result.issues.map(({ field, message }) => `${field}: ${message}`) : []
}

test('forwards a valid submission, without unknown fields', async () => {
  const response = await send({ ...VALID, admin: true })
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('X-Content-Type-Options'), 'nosniff')
  assert.equal(formspree.mock.callCount(), 1)
  const [url, init] = formspree.mock.calls[0]!.arguments
  assert.match(String(url), /^https:\/\/formspree\.io\//)
  assert.deepEqual(JSON.parse(String(init?.body)), { ...VALID, email: 'mary@example.com' })
})

test('requires every field except company', () => {
  assert.deepEqual(issues({ name: '', email: '', service: '', message: '' }), [
    'name: Name is required',
    'email: Email is required',
    'service: Service selection is required',
    'message: Message is required',
  ])
  assert.deepEqual(issues({}).length, 4)
  assert.deepEqual(issues({ ...VALID, company: undefined }), [])
  assert.deepEqual(issues({ ...VALID, company: '' }), [])
})

test('rejects input that is not a flat object of strings', () => {
  for (const input of [null, 'text', 5, [VALID]]) assert.equal(issues(input).length, 1)
  assert.deepEqual(issues({ ...VALID, name: { $ne: '' } }), ['name: Invalid input: expected string'])
  assert.deepEqual(issues({ ...VALID, company: 7 }), ['company: Invalid input: expected string'])
})

test('enforces length limits at the boundary', () => {
  for (const [field, max] of [['name', 100], ['company', 100], ['service', 50], ['message', 5000]] as const) {
    assert.deepEqual(issues({ ...VALID, [field]: 'a'.repeat(max) }), [], field)
    assert.equal(issues({ ...VALID, [field]: 'a'.repeat(max + 1) }).length, 1, field)
  }
})

test('accepts names from any language, however short', async () => {
  for (const name of ['José Núñez', 'Zoë', 'Dr. Smith Jr.', 'D’Angelo', '李明', 'Иван']) {
    assert.deepEqual(issues({ ...VALID, name }), [], name)
  }
  assert.equal((await send({ ...VALID, name: '李明', message: 'a'.repeat(1001) })).status, 200)
})

test('checks names, email addresses and spam markers', () => {
  for (const name of ['Bob <b>', 'Bob\r\nBcc: x']) assert.deepEqual(issues({ ...VALID, name }), ['name: Name contains invalid characters'], name)
  for (const email of ['plain', 'a@b', 'a b@c.com', '.a@b.com', 'a..b@c.com', 'a@-b.com']) {
    assert.deepEqual(issues({ ...VALID, email }), ['email: Invalid email format'], email)
  }
  for (const message of ['<SCRIPT>', 'x JavaScript:y', 'onerror = 1', '<iframe src=x>']) {
    assert.deepEqual(issues({ ...VALID, message }), ['message: Message contains invalid content'], message)
  }
})

test('invalid submissions are refused and never forwarded', async () => {
  const response = await send({ ...VALID, email: 'nope' })
  assert.equal(response.status, 400)
  assert.deepEqual(await response.json(), { error: 'Validation failed', details: [{ field: 'email', message: 'Invalid email format' }] })
  assert.equal(formspree.mock.callCount(), 0)
})

test('allows three submissions per address, then answers 429', async () => {
  const statuses = []
  for (let i = 0; i < 4; i++) statuses.push((await send(VALID, '192.0.2.1')).status)
  assert.deepEqual(statuses, [200, 200, 200, 429])
  assert.equal((await send(VALID, '192.0.2.2')).status, 200)
})

test('reports a delivery failure instead of claiming success', async () => {
  formspree.mock.mockImplementation(async () => Response.json({ error: 'Form not found' }, { status: 404 }))
  assert.equal((await send(VALID)).status, 502)
  formspree.mock.mockImplementation(async () => {
    throw new Error('offline')
  })
  assert.equal((await send(VALID)).status, 502)
})

test('logs at most the first 100 characters of a message', async () => {
  const message = `${'a'.repeat(100)}SECRET`
  await send({ ...VALID, message })
  const logged = JSON.stringify(log.mock.calls.map((call) => call.arguments))
  assert.match(logged, /a{100}\.\.\./)
  assert.doesNotMatch(logged, /SECRET/)
})

test('unreadable JSON is an error, not a crash', async () => {
  assert.equal((await send('{')).status, 500)
})

test('preflight allows only our own origins', () => {
  const allowed = (origin: string) =>
    OPTIONS(new Request('http://localhost/api/contact', { method: 'OPTIONS', headers: { origin } })).headers.get('Access-Control-Allow-Origin')
  assert.equal(allowed('https://www.arkbuilderlabs.com'), 'https://www.arkbuilderlabs.com')
  assert.equal(allowed('https://evil.example'), '')
})
