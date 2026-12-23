import { icon, type IconName } from '../components/icons.ts'
import { CARD_BASE, badge, buttonLink, reveal, stagger } from '../components/ui.ts'
import { SERVICES, SITE_CONFIG } from '../lib/constants.ts'
import { html, type Raw } from '../lib/html.ts'
import type { Page } from '../lib/page.ts'
import { encodePathSegment } from '../lib/security.ts'

const HERO_STATS = [
  { value: '3+', label: 'Years Experience' },
  { value: '100+', label: 'Projects Created' },
  { value: '100%', label: 'Client Satisfaction' },
] as const

const REASONS = [
  { icon: 'Award', value: '3+', label: 'Years of Excellence', description: 'Delivering quality software solutions' },
  { icon: 'Lock', value: 'Security', label: 'First Design', description: 'We build with security in the front of our mind' },
  { icon: 'Cloud', value: 'Multi Cloud', label: 'Certified Partner', description: 'We are certified with Microsoft, Amazon, GitHub, and more!' },
  { icon: 'Target', value: '100%', label: 'Success Rate', description: 'Meeting deadlines and expectations' },
] as const

const PROMISES = [
  { halo: 'bg-success/10', dot: 'bg-success', title: 'Free Consultation', text: 'No-obligation discussion about your project needs' },
  { halo: 'bg-warning/10', dot: 'bg-warning', title: 'Quick Response', text: "We'll get back to you within 24 hours" },
  { halo: 'bg-primary/10', dot: 'bg-primary', title: 'Custom Solutions', text: 'Tailored approach for your unique requirements' },
] as const

function hero(): Raw {
  return html`
    <section class="relative overflow-hidden bg-gradient-to-br from-background via-background to-muted/20 py-20 md:py-32">
      <div class="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div class="absolute inset-0 overflow-hidden">
        <div class="absolute w-full h-full animate-sweep-primary opacity-0">
          <div class="absolute top-0 -left-1/4 w-1/2 h-full bg-gradient-to-r from-transparent via-primary/10 to-transparent transform -skew-x-12"></div>
        </div>
        <div class="absolute w-full h-full animate-sweep-secondary opacity-0">
          <div class="absolute top-0 -right-1/4 w-1/2 h-full bg-gradient-to-r from-transparent via-accent/8 to-transparent transform skew-x-12"></div>
        </div>
        <div class="absolute w-full h-full animate-sweep-tertiary opacity-0">
          <div class="absolute top-0 -left-1/3 w-2/3 h-full bg-gradient-to-r from-transparent via-primary/6 to-transparent transform -skew-x-6"></div>
        </div>
        <div class="absolute inset-0">
          <div class="absolute top-1/4 left-1/4 w-2 h-2 rounded-full bg-primary/20 animate-float-1 opacity-0"></div>
          <div class="absolute top-3/4 right-1/3 w-1 h-1 rounded-full bg-accent/30 animate-float-2 opacity-0"></div>
          <div class="absolute top-1/2 left-2/3 w-1.5 h-1.5 rounded-full bg-primary/15 animate-float-3 opacity-0"></div>
          <div class="absolute top-1/3 right-1/4 w-1 h-1 rounded-full bg-accent/25 animate-float-4 opacity-0"></div>
        </div>
      </div>
      <div data-weather class="absolute inset-0 overflow-hidden pointer-events-none"></div>
      <div class="container mx-auto px-4 relative">
        <div class="max-w-4xl mx-auto text-center space-y-8">
          <div>
            <h1 class="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight">
              <span class="gradient-text">Building Software</span>
              <br>
              <span class="text-foreground">for Every Season</span>
            </h1>
          </div>
          <div>
            <blockquote class="text-sm md:text-base italic text-muted-foreground/80 max-w-xl mx-auto mb-6">
              "Commit to the Lord whatever you do, and he will establish your plans."
              <cite class="block text-xs mt-2 not-italic">— Proverbs 16:3</cite>
            </blockquote>
          </div>
          <div>
            <p class="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">${SITE_CONFIG.mission}</p>
          </div>
          <div>
            <div class="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-6">
              ${buttonLink('/contact', html`<span>Get a Quote</span>${icon('ArrowRight', 'h-4 w-4')}`, { size: 'lgText', className: 'space-x-2' })}
              ${buttonLink('/services', html`${icon('Play', 'h-4 w-4')}<span>View Our Services</span>`, { variant: 'secondary', size: 'lgText', className: 'space-x-2' })}
            </div>
          </div>
          <div>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-8 pt-16">
              ${HERO_STATS.map(({ value, label }) => html`
                <div class="text-center">
                  <div class="text-3xl md:text-4xl font-bold gradient-text">${value}</div>
                  <div class="text-muted-foreground">${label}</div>
                </div>`)}
            </div>
          </div>
        </div>
      </div>
    </section>`
}

function serviceCard(service: (typeof SERVICES)[number]): Raw {
  return html`
    <div class="lift h-full">
      <div class="${CARD_BASE} shadow-sm h-full group hover:shadow-xl duration-300 border-0 bg-card/50 backdrop-blur-sm flex flex-col">
        <div class="flex flex-col space-y-1.5 p-6 text-center pb-4">
          <div class="mx-auto mb-4 w-16 h-16 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            ${icon(service.icon, 'h-8 w-8 text-white')}
          </div>
          <h3 class="font-semibold tracking-tight text-xl md:text-2xl">${service.title}</h3>
        </div>
        <div class="p-6 pt-0 space-y-6 flex-1 flex flex-col">
          <p class="text-muted-foreground text-center min-h-[48px] flex items-center justify-center">${service.description}</p>
          <div class="flex flex-wrap gap-2 justify-center min-h-[32px] items-center">
            ${service.technologies.slice(0, 3).map((technology) => badge(technology, { variant: 'secondary' }))}
          </div>
          <ul class="space-y-2 flex-1 min-h-[72px]">
            ${service.features.slice(0, 3).map((feature) => html`
              <li class="text-sm text-muted-foreground flex items-start">
                <div class="w-1.5 h-1.5 rounded-full bg-primary mt-2 mr-3 flex-shrink-0"></div>
                ${feature}
              </li>`)}
          </ul>
          ${buttonLink(
            `/services/${encodePathSegment(service.id)}`,
            html`Learn More${icon('ArrowRight', 'h-4 w-4 ml-2 group-hover/btn:translate-x-1 transition-transform duration-200')}`,
            { variant: 'ghost', className: 'w-full group/btn mt-auto' },
          )}
        </div>
      </div>
    </div>`
}

function services(): Raw {
  return html`
    <section class="py-20 md:py-32 bg-muted/30">
      <div class="container mx-auto px-4">
        <div class="max-w-6xl mx-auto">
          ${reveal(html`
            <h2 class="text-3xl md:text-5xl font-bold mb-6">Our <span class="gradient-text">Services</span></h2>
            <p class="text-lg text-muted-foreground max-w-2xl mx-auto">We provide comprehensive technology solutions to help your business thrive in the digital age.</p>
          `, { className: 'text-center mb-16' })}
          ${stagger(SERVICES.map(serviceCard), 'grid grid-cols-1 md:grid-cols-3 gap-8 md:items-stretch')}
          ${reveal(
            buttonLink('/services', html`<span>View All Services</span>${icon('ArrowRight', 'h-4 w-4')}`, { size: 'lg', className: 'space-x-2' }),
            { delay: 0.3, className: 'text-center mt-16' },
          )}
        </div>
      </div>
    </section>`
}

function reasons(): Raw {
  return html`
    <section class="py-20 md:py-32 bg-gradient-to-br from-primary to-accent text-white relative overflow-hidden">
      <div class="absolute inset-0 bg-black/10"></div>
      <div class="absolute top-0 left-0 w-full h-full opacity-10">
        <div class="absolute top-10 left-10 w-20 h-20 rounded-full border border-white/20"></div>
        <div class="absolute bottom-10 right-10 w-32 h-32 rounded-full border border-white/20"></div>
        <div class="absolute top-1/3 right-1/4 w-16 h-16 rounded-full border border-white/20"></div>
      </div>
      <div class="container mx-auto px-4 relative">
        <div class="max-w-6xl mx-auto">
          ${reveal(html`
            <h2 class="text-3xl md:text-5xl font-bold mb-6">Why Choose <span class="text-white/90">Ark Builder Labs</span>?</h2>
            <p class="text-lg text-white/80 max-w-2xl mx-auto">We bring experience, dedication, and results to every project we undertake.</p>
          `, { className: 'text-center mb-16' })}
          ${stagger(
            REASONS.map((reason) => html`
              <div class="text-center group">
                <div class="w-16 h-16 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center mx-auto mb-4 group-hover:bg-white/20 transition-colors duration-300">
                  ${icon(reason.icon satisfies IconName, 'h-8 w-8 text-white')}
                </div>
                <div class="text-3xl md:text-4xl font-bold mb-2">${reason.value}</div>
                <div class="text-lg font-semibold mb-2 text-white/90">${reason.label}</div>
                <div class="text-sm text-white/70">${reason.description}</div>
              </div>`),
            'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8',
          )}
        </div>
      </div>
    </section>`
}

function callToAction(): Raw {
  return html`
    <section class="py-20 md:py-32 relative overflow-hidden">
      <div class="absolute inset-0 bg-gradient-to-br from-primary/5 via-accent/5 to-primary/5"></div>
      <div class="absolute inset-0 bg-grid-pattern opacity-5"></div>
      <div class="container mx-auto px-4 relative">
        <div class="max-w-4xl mx-auto text-center">
          ${reveal(html`
            <h2 class="text-3xl md:text-5xl font-bold mb-6">Ready to Build Your Next <span class="gradient-text">Project</span>?</h2>
            <p class="text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">Let's discuss how we can help transform your ideas into powerful, scalable solutions that drive your business forward.</p>
          `)}
          ${reveal(html`
            <div class="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-6">
              ${buttonLink('/contact', html`${icon('MessageCircle', 'h-4 w-4')}<span>Start a Conversation</span>${icon('ArrowRight', 'h-4 w-4')}`, { size: 'lgText', className: 'min-w-[200px] space-x-2' })}
              ${buttonLink('/contact#calendar', html`${icon('Calendar', 'h-4 w-4')}<span>Schedule a Call</span>`, { variant: 'secondary', size: 'lgText', className: 'min-w-[200px] space-x-2' })}
            </div>
          `, { delay: 0.2 })}
          ${reveal(html`
            <div class="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
              ${PROMISES.map(({ halo, dot, title, text }) => html`
                <div class="space-y-2">
                  <div class="w-12 h-12 rounded-full ${halo} flex items-center justify-center mx-auto mb-4">
                    <div class="w-6 h-6 rounded-full ${dot}"></div>
                  </div>
                  <h3 class="font-semibold">${title}</h3>
                  <p class="text-sm text-muted-foreground">${text}</p>
                </div>`)}
            </div>
          `, { delay: 0.3 })}
        </div>
      </div>
    </section>`
}

export function homePage(): Page {
  return {
    path: '/',
    description: SITE_CONFIG.description,
    scripts: ['home'],
    styles: ['home'],
    body: html`<div class="min-h-screen">${hero()}${services()}${reasons()}${callToAction()}</div>`,
  }
}
