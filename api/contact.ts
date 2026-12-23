/**
 * Contact form endpoint, a Vercel Function. It has no imports on purpose, so
 * nothing needs bundling or installing.
 */
interface Submission {
  name: string
  email: string
  company?: string
  service: string
  message: string
}

interface Issue {
  field: string
  message: string
}

const NAME = /^[a-zA-Z\s'-]+$/
const EMAIL = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/
const SPAM = [/<script/i, /javascript:/i, /vbscript:/i, /onload\s*=/i, /onerror\s*=/i, /<iframe/i, /<object/i, /<embed/i]

const LIMITS = {
  name: { max: 100, required: 'Name is required', tooLong: 'Name too long' },
  email: { max: 320, required: 'Email is required', tooLong: 'Email too long' },
  company: { max: 100, required: undefined, tooLong: 'Company name too long' },
  service: { max: 50, required: 'Service selection is required', tooLong: 'Service selection too long' },
  message: { max: 5000, required: 'Message is required', tooLong: 'Message too long' },
} as const

/** Checks untrusted input. Only the known fields come back; anything else is dropped. */
export function validate(input: unknown): { data: Submission } | { issues: Issue[] } {
  if (typeof input !== 'object' || input === null || Array.isArray(input)) {
    return { issues: [{ field: '', message: 'Invalid input: expected object' }] }
  }
  const values = input as Record<string, unknown>
  const issues: Issue[] = []
  const data: Record<string, string> = {}

  for (const [field, { max, required, tooLong }] of Object.entries(LIMITS)) {
    const value = values[field]
    if (value === undefined && required === undefined) continue
    if (typeof value !== 'string') issues.push({ field, message: 'Invalid input: expected string' })
    else if (required !== undefined && value === '') issues.push({ field, message: required })
    else if (value.length > max) issues.push({ field, message: tooLong })
    else if (field === 'name' && !NAME.test(value)) issues.push({ field, message: 'Name contains invalid characters' })
    else if (field === 'email' && !EMAIL.test(value)) issues.push({ field, message: 'Invalid email format' })
    else if (field === 'message' && SPAM.some((pattern) => pattern.test(value))) issues.push({ field, message: 'Message contains invalid content' })
    else data[field] = value
  }
  return issues.length > 0 ? { issues } : { data: data as unknown as Submission }
}

const RATE_LIMIT_WINDOW = 10 * 60 * 1000 // 10 minutes
const RATE_LIMIT_MAX = 3

// Per function instance. A shared store would be needed for a strict limit.
const submissions = new Map<string, { count: number; resetTime: number }>()

function isRateLimited(ip: string, now = Date.now()): boolean {
  for (const [key, { resetTime }] of submissions) if (now > resetTime) submissions.delete(key)
  const entry = submissions.get(ip)
  if (!entry) {
    submissions.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW })
    return false
  }
  if (entry.count >= RATE_LIMIT_MAX) return true
  entry.count++
  return false
}

/** Forwards a submission to Formspree. Returns the reason when that fails. */
async function deliver(submission: Submission): Promise<{ error: string; status?: number } | undefined> {
  const endpoint = process.env['NEXT_PUBLIC_FORMSPREE_ENDPOINT'] || 'https://formspree.io/f/xovnwlwb'
  const key = process.env['FORMSPREE_DEPLOY_KEY']
  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        ...(key && { Authorization: `Bearer ${key}` }),
      },
      body: JSON.stringify(submission),
    })
    const result = (await response.json()) as { ok?: boolean; error?: string }
    if (response.ok && result.ok) return undefined
    return { error: result.error ?? 'Unknown error', status: response.status }
  } catch (error) {
    return { error: error instanceof Error ? error.message : 'Network error' }
  }
}

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
}

function reply(status: number, body: object, headers: Record<string, string> = {}): Response {
  return Response.json(body, { status, headers: { ...SECURITY_HEADERS, ...headers } })
}

export async function POST(request: Request): Promise<Response> {
  try {
    // Vercel sets this header to the real client address.
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    if (isRateLimited(ip)) {
      return reply(429, { error: 'Rate limit exceeded. Please try again later.' }, {
        'Retry-After': String(RATE_LIMIT_WINDOW / 1000),
        'X-RateLimit-Limit': String(RATE_LIMIT_MAX),
        'X-RateLimit-Remaining': '0',
      })
    }

    const result = validate(await request.json())
    if ('issues' in result) return reply(400, { error: 'Validation failed', details: result.issues })

    const submission = { ...result.data, email: result.data.email.toLowerCase() }
    const { message } = submission
    if (message.length > 1000 && submission.name.length < 3) {
      return reply(400, { error: 'Suspicious activity detected' })
    }

    console.log('Contact form submission received:', {
      timestamp: new Date().toISOString(),
      ip,
      name: submission.name,
      email: submission.email,
      company: submission.company || 'Not provided',
      service: submission.service,
      messageLength: message.length,
      // Privacy: never log more than the first 100 characters.
      messagePreview: message.substring(0, 100) + (message.length > 100 ? '...' : ''),
    })

    const failure = await deliver(submission)
    if (failure) {
      console.error('Formspree submission failed:', { timestamp: new Date().toISOString(), ip, ...failure })
      // Do not tell the visitor it worked when delivery failed.
      return reply(502, { error: 'We could not deliver your message. Please try again or email us directly.' })
    }

    return reply(200, {
      success: true,
      message: 'Thank you for your inquiry! We will get back to you within 24 hours.',
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Contact form error:', error)
    return reply(500, { error: 'Internal server error' })
  }
}

const ALLOWED_ORIGINS = ['https://arkbuilderlabs.com', 'https://www.arkbuilderlabs.com']

/** Browser CORS preflight. */
export function OPTIONS(request: Request): Response {
  const origin = request.headers.get('origin') ?? ''
  return new Response(null, {
    status: 200,
    headers: {
      ...SECURITY_HEADERS,
      'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : '',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Max-Age': '86400',
      'Access-Control-Allow-Credentials': 'false',
    },
  })
}
