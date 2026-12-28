// Contact page: form checks and sending, and the Cal.com booking calendar.
type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

// The same pattern as in api/contact.ts.
const EMAIL = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9-]*\.)+[A-Za-z]{2,}$/

const RULES: Record<string, (value: string) => string | undefined> = {
  name: (value) => (value ? undefined : 'Name is required'),
  email: (value) => {
    if (!value) return 'Email is required'
    return EMAIL.test(value) ? undefined : 'Invalid email address'
  },
  service: (value) => (value ? undefined : 'Please select a service'),
  message: (value) => (value ? undefined : 'Message is required'),
}

function setUpForm(form: HTMLFormElement): void {
  const controls = Object.keys(RULES).map((name) => form.elements.namedItem(name) as Control)
  const button = form.querySelector<HTMLButtonElement>('[type=submit]')!
  let submitted = false

  /** Shows or clears the message under a field. Returns true when it is valid. */
  function check(control: Control): boolean {
    const message = RULES[control.name]!(control.value.trim())
    const id = `${control.name}-error`
    let note = document.getElementById(id)
    if (message) {
      if (!note) {
        note = document.createElement('p')
        note.id = id
        note.className = 'text-sm text-destructive'
        control.after(note)
      }
      note.textContent = message
      control.setAttribute('aria-invalid', 'true')
      control.setAttribute('aria-describedby', id)
    } else {
      note?.remove()
      control.removeAttribute('aria-invalid')
      control.removeAttribute('aria-describedby')
    }
    return !message
  }

  function show(status: string | undefined): void {
    for (const box of form.querySelectorAll<HTMLElement>('[data-status]')) box.hidden = box.dataset['status'] !== status
  }

  function setSending(sending: boolean): void {
    button.disabled = sending
    for (const part of button.querySelectorAll<HTMLElement>('[data-when]')) {
      part.hidden = (part.dataset['when'] === 'sending') !== sending
    }
  }

  async function send(): Promise<string> {
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
      })
      if (response.ok) return 'success'
      return response.status === 429 ? 'rate-limit' : 'error'
    } catch {
      return 'error'
    }
  }

  button.disabled = false

  // After the first attempt, each edit re-checks its own field.
  form.addEventListener('input', (event) => {
    const control = event.target as Control
    if (submitted && control.name in RULES) check(control)
  })

  form.addEventListener('submit', async (event) => {
    event.preventDefault()
    submitted = true
    const invalid = controls.filter((control) => !check(control))
    if (invalid.length > 0) {
      invalid[0]!.focus()
      return
    }
    show(undefined)
    setSending(true)
    const status = await send()
    if (status === 'success') {
      form.reset()
      submitted = false
    }
    show(status)
    setSending(false)
  })
}

type CalApi = ((...args: unknown[]) => void) & { q: unknown[]; ns: Record<string, CalApi>; loaded?: boolean }

/** Cal.com's own embed loader: calls queue until its script arrives. */
function loadCalendar(element: HTMLElement): void {
  const queue = (): CalApi => {
    const api = ((...args: unknown[]) => void api.q.push(args)) as CalApi
    api.q = []
    api.ns = {}
    return api
  }
  const cal = queue()
  const embed = queue()
  cal.loaded = true
  cal.ns['consultation'] = embed
  Object.assign(window, { Cal: cal })
  embed('init', 'consultation', {})
  cal('initNamespace', 'consultation')
  embed('inline', { elementOrSelector: element, calLink: element.dataset['calendar'], config: { layout: 'month_view' } })
  embed('ui', { hideEventTypeDetails: false, layout: 'month_view', styles: { branding: { brandColor: 'transparent' } } })

  const script = document.createElement('script')
  script.src = 'https://app.cal.com/embed/embed.js'
  document.head.append(script)
}

const form = document.querySelector<HTMLFormElement>('[data-contact-form]')
if (form) setUpForm(form)

const calendar = document.querySelector<HTMLElement>('[data-calendar]')
if (calendar) {
  // The calendar is by far the heaviest part of the page. Fetch it shortly
  // before it scrolls into view.
  const nearby = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      nearby.disconnect()
      loadCalendar(calendar)
    },
    { rootMargin: '1000px 0px' },
  )
  nearby.observe(calendar)
}
