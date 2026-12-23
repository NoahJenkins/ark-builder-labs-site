// Homepage weather: snow in the light theme, rain and lightning in the dark one.
type Range = readonly [min: number, max: number]

const sky = document.querySelector<HTMLElement>('[data-weather]')
const between = (min: number, max: number): number => min + Math.random() * (max - min)

function particles(count: number, className: string, maxDelay: number, [fastest, slowest]: Range): HTMLElement[] {
  return Array.from({ length: count }, () => {
    const particle = document.createElement('div')
    particle.className = `absolute ${className}`
    particle.style.cssText = `top:-20px;opacity:0;left:${between(0, 100)}%;animation-delay:${between(0, maxDelay)}s;animation-duration:${between(fastest, slowest)}s`
    return particle
  })
}

const snow = () => particles(50, 'w-1 h-1 bg-blue-400 rounded-full animate-snowfall', 10, [3, 7])
const rain = () => particles(80, 'w-0.5 h-4 bg-blue-200/50 animate-rainfall', 3, [0.8, 1.2])

// Placed to stay clear of the text.
const BOLTS: readonly { className: string; duration: Range; delay: Range }[] = [
  { className: 'top-0 left-0 w-full h-1/3 bg-gradient-to-b from-blue-200/10 via-white/5 animate-lightning', duration: [8, 12], delay: [0, 5] },
  { className: 'top-0 right-0 w-2/3 h-1/4 bg-gradient-to-bl from-blue-100/8 via-white/3 animate-lightning-2', duration: [10, 16], delay: [2, 10] },
  { className: 'bottom-0 left-1/4 w-1/2 h-1/5 bg-gradient-to-t from-blue-200/6 via-white/2 animate-lightning', duration: [12, 20], delay: [4, 10] },
]

function lightning(): HTMLElement[] {
  return BOLTS.map(({ className, duration, delay }) => {
    const bolt = document.createElement('div')
    bolt.className = `absolute ${className} to-transparent opacity-0 invisible`
    bolt.style.animationDuration = `${between(...duration)}s`
    bolt.style.animationDelay = `${between(...delay)}s`
    return bolt
  })
}

if (sky) {
  let dark: boolean | undefined
  const update = () => {
    const next = document.documentElement.classList.contains('dark')
    if (next === dark) return
    dark = next
    sky.replaceChildren(...(dark ? [...rain(), ...lightning()] : snow()))
  }
  update()
  new MutationObserver(update).observe(document.documentElement, { attributeFilter: ['class'] })
}
