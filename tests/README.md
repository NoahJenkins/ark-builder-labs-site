# Playwright End-to-End Tests

These tests run the built site in real browsers.

- **`homepage.spec.ts`** - Call-to-action links, scroll reveals, no page errors, readable without JavaScript
- **`navigation.spec.ts`** - Active menu item, mobile menu, 404 page, redirects, social card addresses
- **`blog.spec.ts`** - Listing, post, category filter, images
- **`contact-form.spec.ts`** - Validation, sending, error messages, booking calendar loading
- **`theme-switching.spec.ts`** - Light default, saved choice, homepage weather
- **`responsive-design.spec.ts`** - No sideways scrolling on mobile, tablet and desktop

## Running

```bash
pnpm exec playwright install                       # once, to download the browsers
pnpm run test:e2e                                  # everything
pnpm run test:e2e tests/blog.spec.ts               # one file
pnpm run test:e2e --project=chromium               # one browser
pnpm run test:e2e:ui                               # interactive
```

Playwright builds the site and serves it on port 3000, or uses a server that already
runs there. Set `PORT` to use another port. CI runs Chromium only; a local run covers
Chromium, Firefox, WebKit and two phone profiles.

The contact form tests answer the endpoint inside the browser, so they never send a message.
