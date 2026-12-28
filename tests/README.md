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
pnpm exec playwright install chromium              # once, to download the browser
pnpm run test:e2e                                  # every test, in Chromium
pnpm run test:e2e tests/blog.spec.ts               # one file
pnpm run test:e2e:all                              # every browser (first: pnpm exec playwright install)
pnpm run test:e2e:all --project=firefox            # one other browser
pnpm run test:e2e:ui                               # interactive
```

Playwright builds the site and serves it on port 3000, or uses a server that already
runs there. Set `PORT` to use another port. CI and a plain local run use Chromium
only. Use `test:e2e:all` for a change that browsers may treat differently: it adds Firefox,
WebKit and two phone profiles. Local runs use two workers; `--workers=6` uses more of the machine.

The contact form tests answer the endpoint inside the browser, so they never send a message.
