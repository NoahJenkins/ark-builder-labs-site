import { icon } from '../components/icons.ts'
import { brandCta, pageHero } from '../components/sections.ts'
import { CARD_BASE, CARD_LIFTED, badge, buttonLink, reveal, stagger } from '../components/ui.ts'
import { SERVICES } from '../lib/constants.ts'
import { html, type Raw } from '../lib/html.ts'
import type { Page } from '../lib/page.ts'
import { encodePathSegment } from '../lib/security.ts'

type Service = (typeof SERVICES)[number]

const BENEFITS: Record<Service['id'], readonly string[]> = {
  'web-mobile': [
    'Faster time to market with modern development practices',
    'Scalable architecture that grows with your business',
    'Cross-platform compatibility reducing development costs',
    'SEO-optimized solutions for better online visibility',
    'Responsive design ensuring great user experience across devices',
  ],
  'cloud-engineering': [
    'Reduced infrastructure costs through optimization',
    'Improved scalability and reliability',
    'Enhanced security with cloud-native solutions',
    'Faster deployment and development cycles',
    '24/7 monitoring and automated maintenance',
  ],
  'ai-consulting': [
    'Automated processes reducing manual workload',
    'Data-driven insights for better decision making',
    'Improved customer experience through personalization',
    'Competitive advantage through AI adoption',
    'Future-proof solutions with cutting-edge technology',
  ],
}

const PROCESS: Record<Service['id'], readonly { title: string; description: string }[]> = {
  'web-mobile': [
    { title: 'Discovery & Planning', description: 'Understanding your requirements and user needs' },
    { title: 'Design & Prototyping', description: 'Creating wireframes and interactive prototypes' },
    { title: 'Development', description: 'Building your application with modern technologies' },
    { title: 'Testing & QA', description: 'Comprehensive testing across devices and browsers' },
    { title: 'Deployment & Support', description: 'Launch and ongoing maintenance' },
  ],
  'cloud-engineering': [
    { title: 'Assessment', description: 'Analyzing your current infrastructure and needs' },
    { title: 'Architecture Design', description: 'Creating scalable cloud architecture plans' },
    { title: 'Migration Strategy', description: 'Planning seamless transition to the cloud' },
    { title: 'Implementation', description: 'Executing migration with minimal downtime' },
    { title: 'Optimization', description: 'Continuous monitoring and cost optimization' },
  ],
  'ai-consulting': [
    { title: 'AI Readiness Assessment', description: 'Evaluating your data and infrastructure' },
    { title: 'Strategy Development', description: 'Creating AI implementation roadmap' },
    { title: 'Proof of Concept', description: 'Building and testing AI solutions' },
    { title: 'Full Implementation', description: 'Deploying production-ready AI systems' },
    { title: 'Training & Support', description: 'Team training and ongoing optimization' },
  ],
}

function serviceRow(service: Service, index: number): Raw {
  // Every second row puts its picture on the left.
  const flipped = index % 2 === 1
  return html`
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
      <div class="space-y-6${flipped && ' lg:order-2'}">
        <div class="flex items-center space-x-4">
          <div class="w-16 h-16 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">${icon(service.icon, 'h-8 w-8 text-white')}</div>
          <div><h2 class="text-3xl md:text-4xl font-bold">${service.title}</h2></div>
        </div>
        <p class="text-lg text-muted-foreground">${service.description}</p>
        <div class="space-y-4">
          <h3 class="text-xl font-semibold">What we offer:</h3>
          <ul class="space-y-2">
            ${service.features.map((feature) => html`
              <li class="flex items-start space-x-3">
                ${icon('CheckCircle', 'h-5 w-5 text-success mt-0.5 flex-shrink-0')}
                <span class="text-muted-foreground">${feature}</span>
              </li>`)}
          </ul>
        </div>
        <div class="space-y-3">
          <h3 class="text-lg font-semibold">Technologies we use:</h3>
          <div class="flex flex-wrap gap-2">${service.technologies.map((technology) => badge(technology, { variant: 'secondary' }))}</div>
        </div>
        <div class="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
          ${buttonLink(`/services/${encodePathSegment(service.id)}`, html`<span>Learn More</span>${icon('ArrowRight', 'h-4 w-4')}`, { className: 'space-x-2' })}
          ${buttonLink('/contact', 'Get a Quote', { variant: 'secondary' })}
        </div>
      </div>
      <div class="${flipped ? 'lg:order-1' : ''}">
        <div class="${CARD_BASE} hover:shadow-md border-0 shadow-2xl bg-gradient-to-br from-card to-muted/20">
          <div class="p-8">
            <div class="aspect-square rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">${icon(service.icon, 'h-24 w-24 text-primary')}</div>
          </div>
        </div>
      </div>
    </div>`
}

export function servicesPage(): Page {
  return {
    path: '/services',
    title: 'Our Services',
    description: 'Comprehensive technology solutions including Web/Mobile Development, Cloud Engineering, and AI Consulting services.',
    body: html`
      <div class="min-h-screen">
        ${pageHero({
          heading: html`Our <span class="gradient-text">Services</span>`,
          lead: 'Comprehensive technology solutions to transform your ideas into powerful, scalable applications that drive business growth.',
          verse: 'Commit to the Lord whatever you do, and he will establish your plans.',
          reference: 'Proverbs 16:3',
        })}
        <section class="py-20 md:py-32">
          <div class="container mx-auto px-4">
            <div class="max-w-6xl mx-auto">${stagger(SERVICES.map(serviceRow), 'space-y-20')}</div>
          </div>
        </section>
        ${brandCta({
          heading: 'Ready to Get Started?',
          lead: "Let's discuss your project and see how we can help bring your vision to life.",
          actions: [
            buttonLink('/contact', html`<span>Start Your Project</span>${icon('ArrowRight', 'h-4 w-4')}`, { variant: 'secondary', size: 'lg', className: 'space-x-2' }),
            buttonLink('/about', 'Learn About Us', { variant: 'ghostOnBrand', size: 'lg' }),
          ],
        })}
      </div>`,
  }
}

export function servicePage(service: Service): Page {
  return {
    path: `/services/${encodePathSegment(service.id)}`,
    title: service.title,
    description: service.description,
    body: html`
      <div class="min-h-screen">
        <section class="py-20 md:py-32 bg-gradient-to-br from-background via-muted/20 to-background">
          <div class="container mx-auto px-4">
            <div class="max-w-4xl mx-auto">
              ${reveal(html`
                <a href="/services" class="inline-flex items-center space-x-2 text-muted-foreground hover:text-primary transition-colors mb-8">${icon('ArrowLeft', 'h-4 w-4')}<span>Back to Services</span></a>
                <div class="flex items-center space-x-4 mb-6">
                  <div class="w-16 h-16 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">${icon(service.icon, 'h-8 w-8 text-white')}</div>
                  <h1 class="text-4xl md:text-6xl font-bold">${service.title}</h1>
                </div>
                <p class="text-lg md:text-xl text-muted-foreground mb-8">${service.description}</p>
                <div class="flex flex-wrap gap-3">${service.technologies.map((technology) => badge(technology, { variant: 'secondary', text: 'text-sm' }))}</div>
              `)}
            </div>
          </div>
        </section>
        <section class="py-20 md:py-32">
          <div class="container mx-auto px-4">
            <div class="max-w-6xl mx-auto">
              ${reveal(html`<h2 class="text-3xl md:text-4xl font-bold mb-6">What We <span class="gradient-text">Deliver</span></h2>`, { className: 'text-center mb-16' })}
              ${stagger(
                service.features.map((feature) => html`
                  <div class="${CARD_LIFTED}">
                    <div class="p-6">
                      <div class="flex items-start space-x-3">${icon('CheckCircle', 'h-5 w-5 text-success mt-1 flex-shrink-0')}<span>${feature}</span></div>
                    </div>
                  </div>`),
                'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6',
              )}
            </div>
          </div>
        </section>
        <section class="py-20 md:py-32 bg-muted/30">
          <div class="container mx-auto px-4">
            <div class="max-w-6xl mx-auto">
              ${reveal(html`
                <h2 class="text-3xl md:text-4xl font-bold mb-6">Business <span class="gradient-text">Benefits</span></h2>
                <p class="text-lg text-muted-foreground">How our ${service.title.toLowerCase()} services drive real business value</p>
              `, { className: 'text-center mb-16' })}
              ${stagger(
                BENEFITS[service.id].map((benefit) => html`
                  <div class="flex items-start space-x-4">
                    <div class="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-accent flex items-center justify-center flex-shrink-0 mt-1">${icon('Star', 'h-4 w-4 text-white')}</div>
                    <p class="text-muted-foreground">${benefit}</p>
                  </div>`),
                'grid grid-cols-1 md:grid-cols-2 gap-8',
              )}
            </div>
          </div>
        </section>
        <section class="py-20 md:py-32">
          <div class="container mx-auto px-4">
            <div class="max-w-6xl mx-auto">
              ${reveal(html`
                <h2 class="text-3xl md:text-4xl font-bold mb-6">Our <span class="gradient-text">Process</span></h2>
                <p class="text-lg text-muted-foreground">A proven methodology that ensures successful project delivery</p>
              `, { className: 'text-center mb-16' })}
              ${stagger(
                PROCESS[service.id].map((step, index) => html`
                  <div class="flex items-start space-x-6">
                    <div class="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold flex-shrink-0 text-lg">${index + 1}</div>
                    <div class="space-y-2">
                      <h3 class="text-xl font-bold">${step.title}</h3>
                      <p class="text-muted-foreground">${step.description}</p>
                    </div>
                  </div>`),
                'space-y-8',
              )}
            </div>
          </div>
        </section>
        ${brandCta({
          heading: `Ready to Start Your ${service.title} Project?`,
          lead: 'Get in touch to discuss your requirements and receive a custom proposal.',
          actions: [
            buttonLink('/contact', html`<span>Get a Quote</span>${icon('ArrowRight', 'h-4 w-4')}`, { variant: 'secondary', size: 'lg', className: 'space-x-2' }),
            buttonLink('/services', 'View All Services', { variant: 'ghostOnBrand', size: 'lg' }),
          ],
        })}
      </div>`,
  }
}
