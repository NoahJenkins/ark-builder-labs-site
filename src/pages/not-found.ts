import { html } from '../lib/html.ts'
import type { Page } from '../lib/page.ts'

export function notFoundPage(): Page {
  return {
    path: '/404',
    title: 'Page Not Found',
    description: 'This page could not be found.',
    error: true,
    styles: ['not-found'],
    body: html`
      <div class="not-found">
        <div><h1>404</h1><div><h2>This page could not be found.</h2></div></div>
      </div>`,
  }
}
