import { icon } from '../components/icons.ts'
import { pageHero } from '../components/sections.ts'
import { CARD_LIFTED, reveal, stagger } from '../components/ui.ts'
import { SITE_CONFIG } from '../lib/constants.ts'
import { html } from '../lib/html.ts'
import { image } from '../lib/images.ts'
import type { Page } from '../lib/page.ts'

const VALUES = [
  { icon: 'Heart', title: 'Honesty & Integrity', description: 'We believe in transparent communication and ethical business practices in all our interactions.' },
  { icon: 'Shield', title: 'Service Excellence', description: "We're committed to delivering exceptional quality and exceeding client expectations." },
  { icon: 'Users', title: 'Lasting Relationships', description: 'We build partnerships, not just software, focusing on long-term client success.' },
  { icon: 'Sparkles', title: 'Stewardship', description: 'We treat every project as if it were our own, with care, responsibility, and attention to detail.' },
] as const

const APPROACH = [
  { title: 'Listen & Understand', text: 'We start every project by deeply understanding your business goals, challenges, and technical requirements. Your success is our success.' },
  { title: 'Plan & Design', text: 'We create detailed project plans and architectural designs that align with your objectives while incorporating industry best practices and scalable solutions.' },
  { title: 'Build & Iterate', text: 'Using agile methodologies, we build your solution incrementally, providing regular updates and incorporating your feedback throughout the development process.' },
  { title: 'Support & Grow', text: "Our relationship doesn't end at deployment. We provide ongoing support, maintenance, and enhancement services to help your solution evolve with your business." },
] as const

export function aboutPage(): Page {
  return {
    path: '/about',
    title: 'About Us',
    description: "Learn about Ark Builder Labs' mission, values, and approach to building exceptional software solutions.",
    body: html`
      <div class="min-h-screen">
        ${pageHero({
          heading: html`About <span class="gradient-text">Ark Builder Labs</span>`,
          lead: SITE_CONFIG.tagline,
          verse: 'Here I am. Send me.',
          reference: 'Isaiah 6:8',
        })}
        <section class="py-20 md:py-32">
          <div class="container mx-auto px-4">
            <div class="max-w-4xl mx-auto">
              ${reveal(html`
                <div class="max-w-none text-center mb-16">
                  <h2 class="text-3xl md:text-4xl font-bold mb-8">Our Story</h2>
                  <p class="text-muted-foreground leading-relaxed">
                    In the same way that Noah was faithful with the creation of the Ark as directed by God,
                    Ark Builder Labs was founded on the principal of being faithful with the projects we have
                    been given to steward, creating reliable, enduring software solutions that help businesses
                    navigate the ever-changing digital landscape.
                  </p>
                </div>
              `)}
              ${reveal(html`
                <div class="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
                  <div class="space-y-6">
                    <h3 class="text-2xl font-bold">The Vision</h3>
                    <p class="text-muted-foreground">
                      We envision a world where technology serves as a bridge to better business
                      outcomes, not a barrier. Every line of code we write, every solution we architect,
                      and every relationship we build is guided by this vision.
                    </p>
                    <p class="text-muted-foreground">
                      Our name reflects our commitment to building solutions that stand the test of time,
                      providing refuge and growth opportunities for businesses in any market condition.
                    </p>
                  </div>
                  <div class="relative">
                    <div class="aspect-square rounded-2xl bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                      ${image({ src: '/assets/images/logo.png', alt: 'Ark Builder Labs Logo', sizes: '(max-width: 768px) 100vw, 400px', className: 'w-full h-full object-contain rounded-2xl' })}
                    </div>
                  </div>
                </div>
              `, { delay: 0.2 })}
            </div>
          </div>
        </section>
        <section class="py-20 md:py-32 bg-muted/30">
          <div class="container mx-auto px-4">
            <div class="max-w-4xl mx-auto text-center">
              ${reveal(html`
                <h2 class="text-3xl md:text-4xl font-bold mb-8">Our Mission</h2>
                <blockquote class="text-xl md:text-2xl italic text-muted-foreground leading-relaxed border-l-4 border-primary pl-6">"${SITE_CONFIG.mission}"</blockquote>
              `)}
            </div>
          </div>
        </section>
        <section class="py-20 md:py-32">
          <div class="container mx-auto px-4">
            <div class="max-w-6xl mx-auto">
              ${reveal(html`
                <h2 class="text-3xl md:text-4xl font-bold mb-6">Our <span class="gradient-text">Values</span></h2>
                <p class="text-lg text-muted-foreground max-w-2xl mx-auto">These core principles guide every decision we make and every solution we deliver.</p>
              `, { className: 'text-center mb-16' })}
              ${stagger(
                VALUES.map((value) => html`
                  <div class="${CARD_LIFTED}">
                    <div class="p-8">
                      <div class="flex items-start space-x-4">
                        <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                          ${icon(value.icon, 'h-6 w-6 text-white')}
                        </div>
                        <div class="space-y-2">
                          <h3 class="text-xl font-bold">${value.title}</h3>
                          <p class="text-muted-foreground">${value.description}</p>
                        </div>
                      </div>
                    </div>
                  </div>`),
                'grid grid-cols-1 md:grid-cols-2 gap-8',
              )}
            </div>
          </div>
        </section>
        <section class="py-20 md:py-32 bg-muted/30">
          <div class="container mx-auto px-4">
            <div class="max-w-4xl mx-auto">
              ${reveal(html`
                <h2 class="text-3xl md:text-4xl font-bold mb-6">Our Approach</h2>
                <p class="text-lg text-muted-foreground">We believe in a collaborative, transparent, and results-driven approach to software development.</p>
              `, { className: 'text-center mb-16' })}
              <div class="space-y-12">
                ${APPROACH.map((step, index) => reveal(html`
                  <div class="flex items-start space-x-6">
                    <div class="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center font-bold flex-shrink-0 mt-1">${index + 1}</div>
                    <div>
                      <h3 class="text-xl font-bold mb-2">${step.title}</h3>
                      <p class="text-muted-foreground">${step.text}</p>
                    </div>
                  </div>
                `, { delay: (index + 1) / 10 }))}
              </div>
            </div>
          </div>
        </section>
      </div>`,
  }
}
