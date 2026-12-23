# Project Task Tracker

Last Updated: 2026-12-23

> Living document for major project tasks. Update status continuously during planning and implementation.

## Onboarding
- [x] Run repository analysis and detect tech stack
- [x] Establish docs structure (`docs/architecture/`, `docs/adr/`, `docs/context/`)
- [x] Create initial ADR (`docs/adr/0001-adopt-documentation-structure.md`)
- [x] Generate onboarding summary report

## Architecture & Documentation
- [x] Add/update architecture documentation
- [x] Add context/research notes and update `docs/context/index.md`
- [x] Record new architectural decisions as ADRs

## Security & Quality
- [x] Run dependency/security audit
- [x] Review secret handling and `.gitignore` coverage
- [x] Address critical/high findings

## Security and Automation Hardening
- [x] Add Dependabot auto-merge workflow with strict eligibility gates
- [x] Add branch protection configuration as code with apply + verification automation
- [x] Preserve admin direct-push bypass (`enforce_admins: false`)
- [x] Add shared output encoding utilities (`encodePathSegment`, `escapeXml`, `toSafeJsonLd`)
- [x] Apply sink-level URL path encoding for dynamic service/blog links
- [x] Add targeted unit tests for security helpers
- [x] Document architecture, decisions (ADRs), and implementation context

## Framework-Free Rebuild
- [x] Replace Next.js, React, Tailwind and Framer Motion with a Node build script and plain browser code
- [x] Verify every page against the old site, pixel by pixel
- [x] Record performance before and after (`docs/context/2026-12-23-framework-free-rebuild.md`)
- [ ] Rename the `Jest Tests` check in `ci.yaml`, `pr-repair.json` and the branch protection rule together

## Blocked
- [ ] # TODO: Decide whether to standardize on `pnpm` lockfile only and remove `package-lock.json` (dependency reproducibility policy)

## Follow-ups
- [ ] Review allowlisted files and update types quarterly
- [x] Add regression tests when JSON-LD and RSS/XML sinks are introduced
- [ ] # TODO: Assign owners and due dates for ongoing security/dependency maintenance tasks

## Definition of Done
- [x] Acceptance criteria are met
- [x] Relevant docs are updated (`README`, ADRs, context notes, or architecture docs as applicable)
- [x] Security/quality checks for the change are completed
- [x] Any follow-up work is captured as new TODO items
