import { NAVIGATION_ITEMS, SERVICES, SITE_CONFIG } from '../lib/constants.ts'
import { html, type Raw } from '../lib/html.ts'
import { encodePathSegment } from '../lib/security.ts'
import { icon } from './icons.ts'
import { buttonClass, buttonLink } from './ui.ts'

export function header(path: string): Raw {
  return html`
    <header class="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div class="container mx-auto flex h-16 items-center justify-between px-4">
        <div class="flex items-center space-x-8">
          <a href="/" class="flex items-center space-x-2">
            <div class="h-8 w-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
              <span class="text-white font-bold text-sm">A</span>
            </div>
            <span class="font-bold text-xl gradient-text">${SITE_CONFIG.name}</span>
          </a>
          <nav class="hidden md:flex items-center space-x-6">
            ${NAVIGATION_ITEMS.map(({ name, href }) => {
              const active = path === href
              return html`<a href="${href}"${active && html` aria-current="page"`} class="relative text-sm font-medium transition-colors hover:text-primary py-2 ${active ? 'text-primary' : 'text-muted-foreground'}">${name}${active && html`<div class="nav-indicator absolute -bottom-px left-0 right-0 h-px bg-primary"></div>`}</a>`
            })}
          </nav>
        </div>
        <div class="flex items-center space-x-4">
          <div class="hidden md:block">${buttonLink('/contact', 'Get Started')}</div>
          <button type="button" data-theme-toggle class="${buttonClass({ variant: 'ghost', size: 'icon', className: 'relative' })}">
            ${icon('Sun', 'h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0')}
            ${icon('Moon', 'absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100')}
            <span class="sr-only">Toggle theme</span>
          </button>
          <div class="md:hidden">
            <button type="button" data-menu-toggle aria-expanded="false" aria-controls="mobile-menu" class="${buttonClass({ variant: 'ghost', size: 'icon', className: 'relative' })}">
              ${icon('Menu', 'h-5 w-5 menu-icon-closed')}
              ${icon('X', 'h-5 w-5 menu-icon-open')}
              <span class="sr-only">Toggle menu</span>
            </button>
          </div>
        </div>
      </div>
    </header>`
}

export function mobileMenu(): Raw {
  return html`
    <div class="mobile-backdrop" data-mobile-backdrop="true"></div>
    <div id="mobile-menu" class="mobile-menu" data-mobile-menu="true" inert>
      <div class="flex justify-end mb-4">
        <button type="button" data-menu-close class="mobile-menu-close ${buttonClass({ variant: 'ghost', size: 'iconSmall' })}">
          ${icon('X', 'h-5 w-5')}
          <span class="sr-only">Close menu</span>
        </button>
      </div>
      <div class="flex flex-col space-y-6 mt-8">
        ${NAVIGATION_ITEMS.map(({ name, href }) => html`<a href="${href}" class="text-lg font-medium transition-colors">${name}</a>`)}
        <div class="mobile-menu-divider pt-6 border-t">${buttonLink('/contact', 'Get Started', { className: 'w-full' })}</div>
        <div class="mobile-menu-social pt-4">
          <p class="text-sm mb-2">Connect with us</p>
          <div class="flex space-x-4">
            ${Object.entries(SITE_CONFIG.social).map(([platform, url]) => html`<a href="${url}" class="transition-colors capitalize">${platform}</a>`)}
          </div>
        </div>
      </div>
    </div>`
}

const FOOTER_LINK = 'text-sm text-muted-foreground hover:text-primary transition-colors'

export function footer(): Raw {
  return html`
    <footer class="bg-muted/50 border-t border-border">
      <div class="container mx-auto px-4 py-12">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div class="space-y-4">
            <div class="flex items-center space-x-2">
              <div class="h-8 w-8 rounded-lg bg-linear-to-br from-primary to-accent flex items-center justify-center">
                <span class="text-white font-bold text-sm">A</span>
              </div>
              <span class="font-bold text-xl gradient-text">${SITE_CONFIG.name}</span>
            </div>
            <p class="text-sm text-muted-foreground max-w-xs">${SITE_CONFIG.tagline}</p>
            <div class="space-y-2">
              <p class="text-sm font-medium">Contact</p>
              <p class="text-sm text-muted-foreground">${SITE_CONFIG.email}</p>
            </div>
          </div>
          <div class="space-y-4">
            <h3 class="font-semibold text-sm">Navigation</h3>
            <ul class="space-y-2">
              ${NAVIGATION_ITEMS.map(({ name, href }) => html`<li><a href="${href}" class="${FOOTER_LINK}">${name}</a></li>`)}
            </ul>
          </div>
          <div class="space-y-4">
            <h3 class="font-semibold text-sm">Services</h3>
            <ul class="space-y-2">
              ${SERVICES.map(({ id, title }) => html`<li><a href="/services/${encodePathSegment(id)}" class="${FOOTER_LINK}">${title}</a></li>`)}
            </ul>
          </div>
          <div class="space-y-4">
            <h3 class="font-semibold text-sm">Connect</h3>
            <div class="flex flex-col space-y-2">
              ${Object.entries(SITE_CONFIG.social).map(([platform, url]) => html`<a href="${url}" class="${FOOTER_LINK} capitalize">${platform}</a>`)}
            </div>
          </div>
        </div>
        <div class="mt-8 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <p class="text-sm text-muted-foreground">© ${new Date().getFullYear()} ${SITE_CONFIG.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>`
}
