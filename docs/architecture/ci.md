# CI and Branch Protection Architecture

Last updated: 2026-12-28

## CI Required Checks

Main branch protection, set in GitHub and not by a workflow, requires these exact GitHub Actions job names from `.github/workflows/ci.yaml`:
- `TypeScript & Lint`
- `Jest Tests`
- `Build Check`
- `Playwright Tests`

`Jest Tests` runs the unit tests with Node's own test runner. Jest is gone; the name stays because the protection rule matches it exactly. Rename both together.

Branch protection does not require a pull request to be up to date with `main`. Native auto-merge waits until all four checks pass on the pull request, which can be behind `main`.

## CI Install Limits and Caches

- The four jobs run in parallel. TypeScript/lint and Jest jobs stop after 10 minutes. Build and Playwright jobs stop after 15 minutes.
- Each package, browser, or Linux system-library install stops after 5 minutes. Node setup stops after 3 minutes; explicit cache operations stop after 2 minutes. An install failure fails the job; there is no fallback install or automatic retry.
- `Jest Tests` and `Build Check` need Node only, so they install no packages. The other two jobs enable pnpm through Corepack, at the version `package.json` pins, and install from a frozen lockfile. They keep no package cache: for six packages, setting one up took longer than the download.
- Playwright browser binaries use an exact OS, architecture, OS release (from `/etc/os-release`), and `pnpm-lock.yaml` cache key; `ubuntu-latest` moves between releases, and each release needs its own browser builds. A hit skips browser downloads. A miss installs and caches chromium, the only browser CI uses. Playwright builds the site and serves it with `scripts/serve.ts`. Broad restore keys are prohibited because a different lockfile can require different browser builds.
- CI installs no Linux system libraries. The runner image ships Chrome, so the libraries Chromium needs are already there. If a new image drops one, the browser fails to launch and names the missing library; add `--with-deps` back to the install step then.
- New commits cancel superseded CI runs. A setup timeout requires investigation before another run; do not retry it automatically or increase the limit to obtain a green result.

## Dependabot Update Grouping

Configuration: `.github/dependabot.yml`

- Version updates run once a month for both ecosystems. Security updates ignore the schedule and open as soon as Dependabot has a fix.
- `npm-patch-minor` groups all npm patch and minor version updates.
- `npm-security` groups npm security updates with `applies-to: security-updates`.
- `github-actions-patch-minor` groups all GitHub Actions patch and minor version updates.
- `github-actions-security` groups GitHub Actions security updates with `applies-to: security-updates`.
- Major version updates remain standalone.
- No Dependabot reviewer, assignee, or ignore rule is configured.
- If a security alert stays open after its pull request merges, check whether `pnpm-lock.yaml` still pins the old version, and update the development tool that brings it in.

## Dependabot Auto-Merge Flow

Workflow: `.github/workflows/dependabot-auto-merge.yml` (event-driven, no polling).

- Trigger: `pull_request` on `opened`, `synchronize`, `reopened`, for non-draft PRs into `main` authored by `dependabot[bot]` whose head repository is this one. `github.actor` is not a condition. Nothing from the PR is checked out or executed.
- Patch/minor updates, grouped updates, and every GitHub Actions bump get native auto-merge (`gh pr merge --auto --squash`). GitHub waits for the four required checks.
- Ungrouped major updates get the `major-update` label and are left to pr-repair or a human.
- Auto-merge is enabled with `GITHUB_TOKEN`, so the merge itself does not start the `push` CI run on `main`. Vercel still deploys because its Git integration is a webhook.
- Repository prerequisites: `allow_auto_merge` and `allow_squash_merge` enabled.

## pr-repair

Workflow: `.github/workflows/pr-repair.yml`; see `docs/pr-repair.md`. It runs after failed CI on `dependabot/**` branches, after every CI run on `pr-repair/**` branches, once a day, and as a self-test on pull requests that edit its policy.

## Production Deploys

- Vercel's Git integration deploys every merge to `main`, outside GitHub Actions. It runs the build command in `vercel.json`, serves `dist/`, and deploys `api/contact.ts` as a function.
- Other branches get a preview deployment, except `ci/**` and `dependabot/github_actions/**`. `git.deploymentEnabled` in `vercel.json` turns those off, because they cannot change the site; the pushed branch's own copy of the file is what counts. npm Dependabot branches keep their preview, because Vercel compiles the contact function with those tools.
- To roll back, promote an earlier deployment in Vercel, or revert the commit.

## Administrator Bypass Policy

`enforce_admins` is intentionally set to `false` to preserve administrator direct push workflow while retaining required checks for everyone else. No approving review is required.
