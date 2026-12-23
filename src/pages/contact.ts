import { icon } from '../components/icons.ts'
import { pageHero } from '../components/sections.ts'
import { CARD, CARD_LIFTED, buttonClass, reveal, stagger } from '../components/ui.ts'
import { SERVICES, SITE_CONFIG } from '../lib/constants.ts'
import { html, type Raw } from '../lib/html.ts'
import type { Page } from '../lib/page.ts'

const METHODS = [
  { icon: 'Mail', title: 'Email Us', description: 'Send us a message anytime', value: SITE_CONFIG.email, href: `mailto:${SITE_CONFIG.email}` },
  { icon: 'Clock', title: 'Response Time', description: 'We typically respond within', value: '24 hours', href: null },
] as const

const SOCIALS = [
  { badge: 'in', label: 'linkedin', url: SITE_CONFIG.social.linkedin },
  { badge: 'X', label: 'X/Twitter', url: SITE_CONFIG.social.twitter },
  { badge: 'ig', label: 'instagram', url: SITE_CONFIG.social.instagram },
  { badge: 'f', label: 'facebook', url: SITE_CONFIG.social.facebook },
] as const

const FAQS = [
  {
    question: 'How do you handle project pricing?',
    answer: "We provide custom quotes based on your specific requirements. After our initial consultation, we'll deliver a detailed proposal with transparent pricing and timeline.",
  },
  {
    question: "What's your typical project timeline?",
    answer: "Project timelines vary based on complexity, but most projects range from 4-16 weeks. We'll provide a detailed timeline during our planning phase.",
  },
  {
    question: 'Do you provide ongoing support?',
    answer: 'Yes! We offer various support and maintenance packages to ensure your solution continues to perform optimally after launch.',
  },
  {
    question: 'Can you work with our existing team?',
    answer: 'Absolutely. We frequently collaborate with in-house teams and can adapt our approach to complement your existing development processes.',
  },
] as const

const FIELD =
  'w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all'
const INPUT = `flex h-10 ${FIELD}`

function field(name: string, label: string, control: Raw): Raw {
  return html`
    <div class="space-y-2">
      <label for="${name}" class="text-sm font-medium">${label}</label>
      ${control}
    </div>`
}

function status(name: string, tone: 'success' | 'destructive', message: string): Raw {
  const box = tone === 'success' ? 'bg-success/10 border-success/20' : 'bg-destructive/10 border-destructive/20'
  const text = tone === 'success' ? 'text-success' : 'text-destructive'
  return html`
    <div data-status="${name}" class="flex items-center space-x-2 p-4 ${box} border rounded-lg" hidden>
      ${icon(tone === 'success' ? 'CheckCircle' : 'AlertCircle', `h-5 w-5 ${text}`)}
      <p class="${text}">${message}</p>
    </div>`
}

/** Behaviour lives in src/client/contact.ts. */
function contactForm(): Raw {
  return html`
    <div class="${CARD} hover:shadow-md w-full max-w-2xl mx-auto">
      <div class="flex flex-col space-y-1.5 p-6">
        <h3 class="font-semibold tracking-tight text-2xl text-center">Get in Touch</h3>
        <p class="text-muted-foreground text-center">Tell us about your project and we'll get back to you within 24 hours.</p>
      </div>
      <div class="p-6 pt-0">
        <form data-contact-form class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            ${field('name', 'Name *', html`<input id="name" name="name" placeholder="Your full name" class="${INPUT}">`)}
            ${field('email', 'Email *', html`<input id="email" name="email" type="email" placeholder="your@email.com" class="${INPUT}">`)}
          </div>
          ${field('company', 'Company', html`<input id="company" name="company" placeholder="Your company name (optional)" class="${INPUT}">`)}
          ${field('service', 'Service Interest *', html`
            <select id="service" name="service" class="w-full h-10 px-3 py-2 text-sm bg-background border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent">
              <option value="">Select a service</option>
              ${SERVICES.map(({ id, title }) => html`<option value="${id}">${title}</option>`)}
              <option value="general">General Inquiry</option>
            </select>`)}
          ${field('message', 'Message *', html`<textarea id="message" name="message" rows="6" placeholder="Tell us about your project, timeline, and any specific requirements..." class="flex min-h-[80px] ${FIELD} resize-none"></textarea>`)}
          ${status('success', 'success', "Thank you! We'll get back to you within 24 hours.")}
          ${status('error', 'destructive', 'Something went wrong. Please try again or email us directly.')}
          ${status('rate-limit', 'destructive', 'Rate limit exceeded')}
          <button type="submit" class="${buttonClass({ size: 'lg', className: 'w-full' })}">
            <span data-when="idle" class="contents">${icon('Send', 'h-4 w-4 mr-2')}Send Message</span>
            <span data-when="sending" class="contents" hidden><span class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></span>Sending...</span>
          </button>
          <p class="text-sm text-muted-foreground text-center">Or email us directly at <a href="mailto:${SITE_CONFIG.email}" class="text-primary hover:underline">${SITE_CONFIG.email}</a></p>
        </form>
      </div>
    </div>`
}

export function contactPage(): Page {
  return {
    path: '/contact',
    title: 'Contact Us',
    description: 'Get in touch with Ark Builder Labs for your next software development project. We respond within 24 hours.',
    scripts: ['contact'],
    styles: ['contact'],
    body: html`
      <div class="min-h-screen">
        ${pageHero({
          heading: html`Let's Build Something <span class="gradient-text">Amazing</span>`,
          lead: "Ready to transform your ideas into powerful software solutions? We'd love to hear from you and discuss how we can help your business grow.",
          verse: 'Where there is no counsel, the people fall; But in the multitude of counselors there is safety.',
          reference: 'Proverbs 11:14',
        })}
        <section class="py-20">
          <div class="container mx-auto px-4">
            <div class="max-w-6xl mx-auto">
              ${stagger(
                METHODS.map((method) => html`
                  <div class="${CARD_LIFTED} text-center">
                    <div class="p-8">
                      <div class="w-16 h-16 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300">${icon(method.icon, 'h-8 w-8 text-white')}</div>
                      <h3 class="text-xl font-bold mb-2">${method.title}</h3>
                      <p class="text-muted-foreground text-sm mb-3">${method.description}</p>
                      ${method.href
                        ? html`<a href="${method.href}" class="text-primary hover:underline font-medium">${method.value}</a>`
                        : html`<p class="font-medium">${method.value}</p>`}
                    </div>
                  </div>`),
                'grid grid-cols-1 md:grid-cols-2 gap-8 mb-20 max-w-4xl mx-auto',
              )}
              ${reveal(contactForm())}
            </div>
          </div>
        </section>
        <section id="calendar" class="py-20 md:py-32 bg-muted/30">
          <div class="container mx-auto px-4">
            <div class="max-w-4xl mx-auto text-center">
              ${reveal(html`
                <div class="flex items-center justify-center space-x-3 mb-6">
                  ${icon('Calendar', 'h-8 w-8 text-primary')}
                  <h2 class="text-3xl md:text-4xl font-bold">Schedule a <span class="gradient-text">Consultation</span></h2>
                </div>
                <p class="text-lg text-muted-foreground mb-8">Prefer to talk? Book a free 30-minute consultation to discuss your project in detail.</p>
                <div class="bg-card rounded-xl border overflow-hidden">
                  <div class="cal-container w-full overflow-hidden"><div data-calendar="noahjenkins/consultation"></div></div>
                </div>
              `)}
            </div>
          </div>
        </section>
        <section class="py-20 md:py-32">
          <div class="container mx-auto px-4">
            <div class="max-w-4xl mx-auto">
              ${reveal(html`
                <h2 class="text-3xl md:text-4xl font-bold mb-6">Frequently Asked <span class="gradient-text">Questions</span></h2>
                <p class="text-lg text-muted-foreground">Quick answers to common questions about working with us.</p>
              `, { className: 'text-center mb-16' })}
              ${stagger(
                FAQS.map((faq) => html`
                  <div class="${CARD_LIFTED}">
                    <div class="p-8">
                      <h3 class="text-xl font-bold mb-4 group-hover:text-primary transition-colors">${faq.question}</h3>
                      <p class="text-muted-foreground leading-relaxed">${faq.answer}</p>
                    </div>
                  </div>`),
                'space-y-6',
              )}
            </div>
          </div>
        </section>
        <section class="py-20 md:py-32 bg-muted/30">
          <div class="container mx-auto px-4">
            <div class="max-w-6xl mx-auto">
              ${reveal(html`<h2 class="text-3xl md:text-4xl font-bold mb-6">Connect With <span class="gradient-text">Us</span></h2>`, { className: 'text-center mb-16' })}
              <div class="grid grid-cols-1 md:grid-cols-2 gap-12">
                ${reveal(html`
                  <div class="${CARD} hover:shadow-md">
                    <div class="p-8">
                      <div class="flex items-center space-x-3 mb-6">${icon('MapPin', 'h-6 w-6 text-primary')}<h3 class="text-xl font-bold">Our Location</h3></div>
                      <p class="text-muted-foreground mb-4">Based in Fort Worth, Texas, we proudly serve our local community while leveraging remote capabilities to work with clients across the United States.</p>
                      <p class="font-medium">🤠 Fort Worth, Texas</p>
                      <p class="text-sm text-muted-foreground">Serving our local community & clients nationwide.</p>
                    </div>
                  </div>
                `, { from: 'left' })}
                ${reveal(html`
                  <div class="${CARD} hover:shadow-md">
                    <div class="p-8">
                      <div class="flex items-center space-x-3 mb-6">${icon('MessageCircle', 'h-6 w-6 text-primary')}<h3 class="text-xl font-bold">Follow Us</h3></div>
                      <p class="text-muted-foreground mb-6">Stay updated with our latest projects, insights, and technology updates.</p>
                      <div class="space-y-3">
                        ${SOCIALS.map(({ badge, label, url }) => html`
                          <a href="${url}" class="flex items-center space-x-3 text-muted-foreground hover:text-primary transition-colors group">
                            <div class="w-8 h-8 rounded-full bg-muted group-hover:bg-primary/10 flex items-center justify-center"><span class="text-[11px] font-semibold uppercase tracking-wide" aria-hidden="true">${badge}</span></div>
                            <span class="capitalize font-medium">${label}</span>
                          </a>`)}
                      </div>
                    </div>
                  </div>
                `, { from: 'right' })}
              </div>
            </div>
          </div>
        </section>
      </div>`,
  }
}
