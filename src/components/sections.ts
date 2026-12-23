import { html, type Raw, type Renderable } from '../lib/html.ts'
import { reveal } from './ui.ts'

/** Opening section shared by the inner pages: heading, lead text and a verse. */
export function pageHero({ heading, lead, verse, reference }: { heading: Renderable; lead: string; verse: string; reference: string }): Raw {
  return html`
    <section class="py-20 md:py-32 bg-gradient-to-br from-background via-muted/20 to-background">
      <div class="container mx-auto px-4">
        <div class="max-w-4xl mx-auto text-center">
          ${reveal(html`
            <h1 class="text-4xl md:text-6xl font-bold mb-6">${heading}</h1>
            <p class="text-lg md:text-xl text-muted-foreground mb-8">${lead}</p>
            <blockquote class="text-sm md:text-base italic text-muted-foreground/80 max-w-xl mx-auto">
              "${verse}"
              <cite class="block text-xs mt-2 not-italic">— ${reference}</cite>
            </blockquote>
          `)}
        </div>
      </div>
    </section>`
}

/** Closing call to action on the brand gradient, used by the services pages. */
export function brandCta({ heading, lead, actions }: { heading: string; lead: string; actions: Renderable }): Raw {
  return html`
    <section class="py-20 md:py-32 bg-gradient-to-br from-primary to-accent text-white">
      <div class="container mx-auto px-4">
        <div class="max-w-4xl mx-auto text-center">
          ${reveal(html`
            <h2 class="text-3xl md:text-5xl font-bold mb-6">${heading}</h2>
            <p class="text-lg md:text-xl text-white/90 mb-8">${lead}</p>
            <div class="flex flex-col md:flex-row items-center justify-center space-y-4 md:space-y-0 md:space-x-6">${actions}</div>
          `)}
        </div>
      </div>
    </section>`
}
