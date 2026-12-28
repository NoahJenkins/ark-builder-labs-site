// Shared by every page: theme toggle, mobile menu and scroll reveals.
const root = document.documentElement

function setTheme(theme: string): void {
  // Switch colours at once instead of running every element's transition.
  const freeze = document.createElement('style')
  freeze.textContent = '*,*::before,*::after{transition:none!important}'
  document.head.append(freeze)
  root.classList.remove('light', 'dark')
  root.classList.add(theme)
  root.style.colorScheme = theme
  getComputedStyle(document.body).opacity
  setTimeout(() => freeze.remove(), 1)
}

document.querySelector('[data-theme-toggle]')?.addEventListener('click', () => {
  const theme = root.classList.contains('dark') ? 'light' : 'dark'
  setTheme(theme)
  try {
    localStorage.setItem('theme', theme)
  } catch {
    // Storage is blocked: the choice lasts for this page only.
  }
})

// Keep other open tabs in step.
addEventListener('storage', (event) => {
  if (event.key === 'theme') setTheme(event.newValue === 'dark' ? 'dark' : 'light')
})

const menu = document.querySelector<HTMLElement>('[data-mobile-menu]')
const menuToggle = document.querySelector<HTMLElement>('[data-menu-toggle]')
const page = document.querySelector<HTMLElement>('[data-page]')

function setMenu(open: boolean): void {
  if (!menu || !menuToggle || !page) return
  root.toggleAttribute('data-menu-open', open)
  menu.inert = !open
  page.inert = open
  menuToggle.setAttribute('aria-expanded', String(open))
  if (open) menu.querySelector<HTMLElement>('[data-menu-close]')?.focus()
  else menuToggle.focus()
}

menuToggle?.addEventListener('click', () => setMenu(!root.hasAttribute('data-menu-open')))
document.querySelector('[data-mobile-backdrop]')?.addEventListener('click', () => setMenu(false))
menu?.addEventListener('click', (event) => {
  if ((event.target as Element).closest('a, [data-menu-close]')) setMenu(false)
})
addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && root.hasAttribute('data-menu-open')) setMenu(false)
})

// Waits until an element's edge is a tenth of the way up the screen. A share of
// the element itself would never be reached by one many screens tall.
const reveals = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue
      target.classList.add('in-view')
      reveals.unobserve(target)
    }
  },
  { rootMargin: '0px 0px -10%' },
)
for (const element of document.querySelectorAll('.reveal, .stagger')) reveals.observe(element)
