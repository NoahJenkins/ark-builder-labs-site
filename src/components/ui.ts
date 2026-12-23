import { html, type Raw, type Renderable } from '../lib/html.ts'

const BUTTON_BASE =
  'inline-flex items-center justify-center whitespace-nowrap font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98]'

const BUTTON_VARIANTS = {
  primary: 'bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg hover:shadow-xl',
  secondary: 'border-2 border-primary text-primary bg-background hover:bg-primary hover:text-primary-foreground',
  ghost: 'text-muted-foreground hover:text-primary hover:bg-primary/5',
  // Ghost button on the brand gradient.
  ghostOnBrand: 'text-white border-white hover:bg-white hover:text-primary',
} as const

const BUTTON_SIZES = {
  default: 'rounded-lg h-10 px-4 py-2 text-sm',
  lg: 'rounded-md h-11 px-8 text-sm',
  lgText: 'rounded-md h-11 px-8 text-base',
  icon: 'rounded-lg h-10 w-10 text-sm',
  iconSmall: 'rounded-lg h-8 w-8 text-sm',
} as const

interface ButtonOptions {
  variant?: keyof typeof BUTTON_VARIANTS
  size?: keyof typeof BUTTON_SIZES
  /** Extra classes. They must not set a property the variant or size sets. */
  className?: string
}

export function buttonClass({ variant = 'primary', size = 'default', className = '' }: ButtonOptions = {}): string {
  return [BUTTON_BASE, BUTTON_VARIANTS[variant], BUTTON_SIZES[size], className].filter(Boolean).join(' ')
}

export function buttonLink(href: string, content: Renderable, options?: ButtonOptions): Raw {
  return html`<a class="${buttonClass(options)}" href="${href}">${content}</a>`
}

const BADGE_BASE =
  'inline-flex items-center rounded-full border px-2.5 py-0.5 font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent'

export const BADGE_VARIANTS = {
  default: 'bg-primary text-primary-foreground hover:bg-primary/80',
  secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
} as const

export function badge(
  content: Renderable,
  { variant = 'default', text = 'text-xs', className = '' }: { variant?: keyof typeof BADGE_VARIANTS; text?: string; className?: string } = {},
): Raw {
  return html`<div class="${[BADGE_BASE, BADGE_VARIANTS[variant], text, className].filter(Boolean).join(' ')}">${content}</div>`
}

/** Shared by every card. Each card adds its own border, background and hover shadow. */
export const CARD_BASE = 'rounded-xl text-card-foreground transition-all'
export const CARD = `${CARD_BASE} border bg-card shadow-sm`
export const CARD_LIFTED = `${CARD} group hover:shadow-lg duration-300`

interface RevealOptions {
  from?: 'up' | 'left' | 'right'
  /** Seconds to wait after the element scrolls into view. */
  delay?: number
  className?: string
}

/** Fades its content in the first time it scrolls into view (see src/client/site.ts). */
export function reveal(content: Renderable, { from = 'up', delay = 0, className = '' }: RevealOptions = {}): Raw {
  return html`<div class="${`reveal reveal-${from} ${className}`.trim()}"${delay > 0 && html` style="--delay:${delay}s"`}>${content}</div>`
}

/** Fades its items in one after another the first time the group scrolls into view. */
export function stagger(items: readonly Renderable[], className: string): Raw {
  return html`<div class="stagger ${className}">${items.map((item, index) => html`<div style="--i:${index}">${item}</div>`)}</div>`
}
