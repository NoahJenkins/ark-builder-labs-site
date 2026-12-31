# AGENTS.md

This file provides guidance to agents when working with code in this repository.

- Build / run
  - Dev server: pnpm run dev (port 3000, or `PORT`)
  - Build: pnpm run build (writes `dist/`; needs Node only, no install)
  - Lint: pnpm run lint (strict `tsc`)

- Testing
  - What a change does to the site: `pnpm run compare` builds this checkout and its merge base with `origin/main`, then lists the built files that differ, and the pages that use a changed image or font. It takes under a second and needs no install. Run it before any browser comparison: open only the pages it names, and none if the site is identical. It does not cover `api/` or `vercel.json`.
  - Unit tests: `node --test src/__tests__/blog.test.ts` for one file, `pnpm test` for all.
  - A test that reads markup must check the whole element: the tag as well as the attribute (`<a href>`, not any `href`), and a file URL against the files in `public/`, not a prefix.
  - E2E: `pnpm run test:e2e tests/navigation.spec.ts`. Playwright builds the site and serves it on a free port that the system chooses, never on a server that already runs, so no `PORT` is needed and checkouts can test at the same time. It runs Chromium only, like CI; use `pnpm run test:e2e:all` just for changes that browsers may treat differently.

- Key non-obvious rules (avoid mistakes)
  - No npm packages in the site or its build. Development tools only: TypeScript, Playwright, `@types/node`. See [`docs/adr/adr-0004-framework-free-site.md`](docs/adr/adr-0004-framework-free-site.md:1).
  - Node runs the TypeScript files directly by stripping types: import with the `.ts` extension, and use no enums, namespaces or parameter properties.
  - Build HTML only with the `html` template tag in [`src/lib/html.ts`](src/lib/html.ts:1). It escapes every value. `raw()` skips that, so give it only trusted markup.
  - Tailwind is gone. [`src/styles/utilities.css`](src/styles/utilities.css:1) holds only the utility classes in use, so a new class name does nothing until you add its rule.
  - `* { border-color }` in [`src/styles/site.css`](src/styles/site.css:1) beats border color utilities on purpose; the design depends on it.
  - `space-y-*` skips the last child, so a hidden sibling still shifts the layout. Create such elements in the browser script instead.
  - Scroll reveals: use `reveal()` / `stagger()` from [`src/components/ui.ts`](src/components/ui.ts:1). Easing curve: `cubic-bezier(0.25, 0.25, 0.25, 0.75)`.
  - `api/contact.ts` must stay self-contained, and must log only the first 100 chars of the message for privacy. Do not remove that behavior.
  - Pages are static, so dates and content are fixed at build time. A blog post appears after a deploy.
  - The CI job is still named `Jest Tests` because branch protection requires that name.

(Only list surprising, project-specific constraints here — everything else follows standard practices.)

## Agent pull requests

Mode: auto-merge

Finished work in this repository is a merged pull request. Use the `ship`
skill in `.agents/skills/ship/` for every change. This rule replaces any
general instruction to stop at a local change.

Merge a pull request only after Codex is clean on its exact head. Codex does not
start by itself here: comment `@codex review` after you open the pull request and
after every push, fix what it finds, and only then queue the merge.

A merge to `main` deploys the site to production on Vercel. This mode permits
that deploy.

Branches named `ci/**` and `dependabot/github_actions/**` get no Vercel preview,
so do not wait for a Vercel check before you merge them. Use `ci/` only for a
change that cannot alter the built site or the contact function.
