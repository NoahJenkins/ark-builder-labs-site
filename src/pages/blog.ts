import { icon } from '../components/icons.ts'
import { pageHero } from '../components/sections.ts'
import { CARD, CARD_BASE, badge, reveal } from '../components/ui.ts'
import { formatDate, type BlogPost } from '../lib/blog.ts'
import { html, type Raw } from '../lib/html.ts'
import { image } from '../lib/images.ts'
import { renderMarkdown } from '../lib/markdown.ts'
import type { Page } from '../lib/page.ts'
import { encodePathSegment } from '../lib/security.ts'

const postPath = (post: BlogPost) => `/blog/${encodePathSegment(post.slug)}`

function featuredPost(post: BlogPost): Raw {
  return html`
    <div class="mb-16" data-category="${post.category}">
      <div class="${CARD_BASE} shadow-sm overflow-hidden hover:shadow-xl duration-300 border-0 bg-gradient-to-br from-card to-muted/20">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-0">
          <div class="aspect-video lg:aspect-square bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center relative overflow-hidden">
            ${post.image
              ? image({ src: post.image, alt: post.title, sizes: '(max-width: 1024px) 100vw, 50vw', className: 'absolute inset-0 w-full h-full object-cover', eager: true })
              : html`<div class="text-4xl">📝</div>`}
          </div>
          <div class="p-8 flex flex-col justify-center">
            ${badge(post.category, { className: 'w-fit mb-4' })}
            <h2 class="text-2xl md:text-3xl font-bold mb-4 transition-colors">${post.title}</h2>
            <p class="text-muted-foreground mb-6 leading-relaxed">${post.excerpt}</p>
            <div class="flex items-center justify-between">
              <div class="flex items-center space-x-4 text-sm text-muted-foreground">
                <div class="flex items-center space-x-1">${icon('Calendar', 'h-4 w-4')}<span>${formatDate(post.publishedAt)}</span></div>
                <div class="flex items-center space-x-1">${icon('Clock', 'h-4 w-4')}<span>${post.readTime}</span></div>
              </div>
              <a href="${postPath(post)}" class="inline-flex items-center space-x-2 text-primary hover:underline font-medium group"><span>Read More</span>${icon('ArrowRight', 'h-4 w-4 group-hover:translate-x-1 transition-transform')}</a>
            </div>
          </div>
        </div>
      </div>
    </div>`
}

function regularPost(post: BlogPost, index: number): Raw {
  return html`
    <div data-category="${post.category}">
      ${reveal(html`
        <div class="${CARD} h-full group hover:shadow-xl duration-300">
          <div class="aspect-video bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center relative overflow-hidden">
            ${post.image
              ? image({ src: post.image, alt: post.title, sizes: '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw', className: 'absolute inset-0 w-full h-full object-cover' })
              : html`<div class="text-2xl">📄</div>`}
          </div>
          <div class="flex flex-col space-y-1.5 p-6">
            ${badge(post.category, { className: 'w-fit mb-2' })}
            <h3 class="font-semibold leading-none tracking-tight group-hover:text-primary transition-colors line-clamp-2">${post.title}</h3>
          </div>
          <div class="p-6 pt-0">
            <p class="text-muted-foreground mb-6 line-clamp-3">${post.excerpt}</p>
            <div class="flex items-center justify-between">
              <div class="flex flex-col space-y-1 text-xs text-muted-foreground">
                <div class="flex items-center space-x-1">${icon('Calendar', 'h-3 w-3')}<span>${formatDate(post.publishedAt)}</span></div>
                <div class="flex items-center space-x-1">${icon('Clock', 'h-3 w-3')}<span>${post.readTime}</span></div>
              </div>
              <a href="${postPath(post)}" class="text-primary hover:underline text-sm font-medium group/link">
                <span class="inline-flex items-center space-x-1"><span>Read</span>${icon('ArrowRight', 'h-3 w-3 group-hover/link:translate-x-1 transition-transform')}</span>
              </a>
            </div>
          </div>
        </div>
      `, { delay: index / 10, className: 'h-full' })}
    </div>`
}

function postList(posts: readonly BlogPost[]): Raw {
  const categories = ['All', ...new Set(posts.map((post) => post.category))]
  const regular = posts.filter((post) => !post.featured)
  return html`
    <div class="max-w-6xl mx-auto">
      <div class="mb-12">
        <div class="flex flex-wrap gap-3 justify-center">
          ${categories.map((category, index) => html`<button type="button" data-filter="${category}" aria-pressed="${index === 0 ? 'true' : 'false'}" class="filter-badge inline-flex items-center rounded-full border border-transparent px-2.5 py-0.5 text-xs font-semibold cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2">${category}</button>`)}
        </div>
      </div>
      ${posts.filter((post) => post.featured).map(featuredPost)}
      ${regular.length > 0 && html`<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">${regular.map(regularPost)}</div>`}
    </div>`
}

function comingSoon(): Raw {
  return reveal(html`
    <div class="max-w-md mx-auto">
      <div class="text-6xl mb-6">✍️</div>
      <h3 class="text-2xl font-semibold mb-4">Coming Soon</h3>
      <p class="text-muted-foreground">We're working on some great content. Check back soon for insights on web development, cloud engineering, and AI technology.</p>
    </div>
  `, { className: 'text-center py-20' })
}

export function blogPage(posts: readonly BlogPost[]): Page {
  return {
    path: '/blog',
    title: 'Blog',
    description: 'Insights, tutorials, and thoughts on web development, cloud engineering, and AI technology from the Ark Builder Labs team.',
    scripts: ['blog'],
    body: html`
      <div class="min-h-screen">
        ${pageHero({
          heading: html`Insights & <span class="gradient-text">Updates</span>`,
          lead: 'Stay updated with the latest in web development, cloud engineering, and AI technology through our technical insights and industry analysis.',
          verse: 'A fool vents all his feelings, But a wise man holds them back.',
          reference: 'Proverbs 29:11',
        })}
        <section class="py-20">
          <div class="container mx-auto px-4">${posts.length === 0 ? comingSoon() : postList(posts)}</div>
        </section>
      </div>`,
  }
}

export function blogPostPage(post: BlogPost): Page {
  return {
    path: postPath(post),
    title: post.title,
    description: post.excerpt,
    type: 'article',
    ...(post.image !== undefined && { image: post.image }),
    body: html`
      <div class="min-h-screen">
        <section class="py-20 md:py-32 bg-gradient-to-br from-background via-muted/20 to-background">
          <div class="container mx-auto px-4">
            <div class="max-w-4xl mx-auto">
              <div>
                <a href="/blog" class="inline-flex items-center space-x-2 text-muted-foreground hover:text-primary transition-colors mb-8">${icon('ArrowLeft', 'h-4 w-4')}<span>Back to Blog</span></a>
                ${badge(post.category, { className: 'mb-4 ml-4' })}
                <h1 class="text-4xl md:text-6xl font-bold mb-6">${post.title}</h1>
                <div class="flex items-center space-x-6 text-muted-foreground mb-8">
                  <div class="flex items-center space-x-2">${icon('Calendar', 'h-5 w-5')}<span>${formatDate(post.publishedAt)}</span></div>
                  <div class="flex items-center space-x-2">${icon('Clock', 'h-5 w-5')}<span>${post.readTime}</span></div>
                </div>
                <p class="text-lg md:text-xl text-muted-foreground">${post.excerpt}</p>
              </div>
            </div>
          </div>
        </section>
        <section class="py-20">
          <div class="container mx-auto px-4">
            <div class="max-w-4xl mx-auto">
              <div>
                <div class="max-w-none">${renderMarkdown(post.content)}</div>
              </div>
            </div>
          </div>
        </section>
      </div>`,
  }
}
