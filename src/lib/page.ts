import type { Raw } from './html.ts'

export interface Page {
  /** Site path starting with "/". */
  path: string
  /** Omit on the homepage, which uses the site name alone. */
  title?: string
  description: string
  body: Raw
  type?: 'website' | 'article'
  /** Social card image path. Defaults to the shared card. */
  image?: string
  /** Client scripts from src/client, on top of the shared `site.ts`. */
  scripts?: readonly string[]
  /** Stylesheets from src/styles, on top of the shared ones. */
  styles?: readonly string[]
  /** Error pages: not indexed, no canonical URL or social card. */
  error?: boolean
}
