---
title: "ADR-0004: Framework-Free Static Site"
status: "Accepted"
date: "2026-12-23"
authors: "Maintainer"
tags: ["architecture", "decision", "dependencies", "performance"]
supersedes: ""
superseded_by: ""
---

# ADR-0004: Framework-Free Static Site

## Status

Accepted

## Context

The site is ten pages of fixed content and one contact form. It was built with
Next.js, React, Tailwind and Framer Motion, which locked about 850 npm packages.
Those packages produced 109 Dependabot alerts, and 163 of the last 246 commits
were dependency updates. Each page also sent more than 200 KB of compressed
JavaScript to show content that never changes.

The site had to look and behave exactly as before.

## Decision

Generate the pages with a Node script and use no npm package in the site or its
build. Keep three development tools: TypeScript, Playwright and `@types/node`.

- Pages are functions that return HTML from an escaping template tag.
- Node strips TypeScript types itself, for the build and for the browser scripts.
- The CSS that Tailwind generated is now a plain file in the repository.
- Browser features replace libraries: CSS transitions with `IntersectionObserver`
  for animation, view transitions for the menu indicator, speculation rules for
  link prefetching.
- Vercel serves the files, and runs `api/contact.ts` as a function. It compiles that one file with the repository's TypeScript.

## Consequences

### Positive

- **POS-001**: A Dependabot alert can now only concern a development tool or a CI action. No code from either is sent to visitors.
- **POS-002**: Pages show sooner and do far less work on phones. See the [performance notes](../context/2026-12-23-framework-free-rebuild.md).
- **POS-003**: The site build takes well under a second and needs no install.
- **POS-004**: Pages can be read with JavaScript off.

### Negative

- **NEG-001**: We own the template, Markdown and build code, about what the libraries did for us. Unit tests cover it.
- **NEG-002**: Markdown support is a subset. The build stops on anything else, such as a table.
- **NEG-003**: A utility class must exist in `src/styles/utilities.css` before it does anything.
- **NEG-004**: Images are not resized automatically. Smaller copies are made by hand.
- **NEG-005**: No ESLint. Strict TypeScript catches part of what it did.
- **NEG-006**: Interactive features beyond this size, such as accounts or a dashboard, would justify a framework again.

## Alternatives Considered

### Keep Next.js and trim packages

- **ALT-001**: **Description**: Drop Framer Motion, React Hook Form and similar libraries, and keep the framework.
- **ALT-002**: **Rejection Reason**: Next.js, Tailwind and ESLint bring most of the packages, and most of the JavaScript is React itself.

### A static site generator such as Astro or Eleventy

- **ALT-003**: **Description**: Same static output with a maintained tool.
- **ALT-004**: **Rejection Reason**: Hundreds of packages again, for ten pages.

## References

- **REF-001**: `scripts/build.ts`, `src/lib/html.ts`, `src/lib/markdown.ts`
- **REF-002**: [Performance before and after](../context/2026-12-23-framework-free-rebuild.md)
- **REF-003**: [ADR-0003 Output Encoding Strategy](./adr-0003-output-encoding-strategy.md)
