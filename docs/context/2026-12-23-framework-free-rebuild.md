# Framework-Free Rebuild: Performance Before and After

Date: 2026-12-23
Related ADR: [ADR-0004 Framework-Free Static Site](../adr/adr-0004-framework-free-site.md)

## Summary

The site moved from Next.js to generated static pages with no npm packages. It
looks the same. On a slow phone, pages now show their first content in about
0.4 s instead of 0.9 s, and send 1 to 3 KB of JavaScript instead of 209 to 258 KB.

## Page Speed

A simulated slow phone: 390x844 screen, CPU slowed 4 times, 1.6 Mbps, 150 ms
round trip. Median of 11 loads per page, compressed, with empty caches. Both
sites ran at the same time on one GitHub Actions runner, taking turns.

First content (FCP) and largest content (LCP), in milliseconds:

| Page | FCP before | FCP after | LCP before | LCP after |
| --- | ---: | ---: | ---: | ---: |
| `/` | 928 | 448 | 928 | 448 |
| `/about` | 888 | 404 | 888 | 712 |
| `/services` | 896 | 416 | 896 | 684 |
| `/services/web-mobile` | 892 | 400 | 892 | 452 |
| `/blog` | 900 | 396 | 972 | 768 |
| `/blog/welcome-to-our-blog` | 892 | 400 | 892 | 400 |
| `/contact` | 912 | 428 | 912 | 700 |

Download size in KB, and main thread work in milliseconds of CPU time:

| Page | Total before | Total after | JS before | JS after | Work before | Work after |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | 321 | 81 | 219 | 2 | 734 | 335 |
| `/about` | 311 | 90 | 216 | 1 | 565 | 200 |
| `/services` | 296 | 78 | 213 | 1 | 587 | 210 |
| `/services/web-mobile` | 303 | 78 | 211 | 1 | 655 | 246 |
| `/blog` | 328 | 105 | 218 | 2 | 556 | 181 |
| `/blog/welcome-to-our-blog` | 298 | 77 | 209 | 1 | 493 | 168 |
| `/contact` | 402 | 81 | 258 | 3 | 893 | 250 |

- Time the page was blocked (TBT) went from 47-81 ms to 0 on every page.
- Requests per page went from 16-24 to 5-7.
- Layout shift (CLS) is unchanged, except `/about`, which improved from 0.013 to 0.000. `/blog` is the highest at 0.09, before and after.
- `/contact` now loads the Cal.com calendar when the visitor gets near it. Its own download, when that happens, is the same as before.

These are lab numbers. The difference on a fast laptop is smaller.

## Build and Maintenance

| | Before | After |
| --- | ---: | ---: |
| Installed packages | 759 | 6 |
| `node_modules` | 650 MB | 46 MB |
| Install, GitHub runner | 5.9 s | 0.5 s |
| Build, GitHub runner | 13.2 s | 0.5 s |
| Vercel build and deploy | 23 s | 8 s |

Before the change the repository had 109 Dependabot alerts in its history, and
163 of the last 246 commits came from Dependabot. The six packages left are
TypeScript, Playwright, `@types/node` and what those need. GitHub Actions
updates continue as before; they were 27 of 164 Dependabot commits.

## What Got Slower or Harder

- Moving between pages is a full page load now. Browsers that support speculation rules fetch the next page early, so it stays quick there. Other browsers ask the server first.
- Each page carries its own copy of the CSS, about 9 KB compressed. That removes a request on the first page and repeats the bytes on later ones.
- Images need smaller copies made by hand. See the [blog guide](../../content/blog/README.md).
- Markdown tables and React components in posts are not supported. The archived post `ai-integration-practical-guide` uses a table and needs an edit before it can be published.

## How Sameness Was Checked

- **Pixels**: 10 pages, 3 screen sizes, light and dark: 60 full-page screenshots of each site. All match to within 16 pixels of anti-aliasing noise, except the blog post date below. Animated snow and rain were hidden because they are random.
- **Animation**: menu, hover and scroll reveal timings match within a frame or two.
- **Form checks**: 200,000 generated submissions got the same accept or reject result, with the same fields flagged, from the old Zod schema and the new code.
- **Posts**: the published post gives the same HTML from the old MDX renderer and the new one.
- **Browsers**: end-to-end tests pass in Chromium, Firefox and a phone profile. WebKit (Safari) could not run on the test machine.

## Intentional Differences

- The blog post date is always 9/30/2025, its real date. The old listing showed 9/29 to visitors in US time zones.
- Blog category filters are real buttons, so they work from the keyboard.
- Fonts come from our own server instead of Google.
- Pages can be read with JavaScript off.

## Open Questions

- `/blog` layout shift of 0.09 was there before and is close to the 0.1 limit for a good score.
