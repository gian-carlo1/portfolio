# AGENTS.md

Universal repository instructions for all AI coding agents (local CLI/IDE agents and GitHub Actions CI agents).

## Hard Rules (Non-Negotiable)

1. **All work happens on a `feat/*` or `fix/*` branch created from `develop`.** Commit and push that branch after every verified change.
2. **Never commit or push directly to `develop` or `main`.** No commits authored on those branches, no cherry-picks, no force-pushes, no deploying by hand.
3. **`develop` only receives merges from `feat/*` / `fix/*` branches, and only after the user confirms.** No PR is needed. Merge with `--no-ff`, push `develop`, then delete the merged branch locally and on `origin` (see [Branch Workflow](#branch-workflow)).
4. **`main` only receives Pull Requests from `develop`, and only when the user asks for one.** Never open a PR to `main` from a `feat/*` or `fix/*` branch. Never open one on your own initiative.
5. **Run verification on the feature branch before every commit and push:**
   - `npm run format:check` (Prettier)
   - `npm run build` (`ng build --configuration production`)
   - `npm test` (`ng test --watch=false`)
   - `npx playwright test` (E2E & accessibility checks)

   Run each check once per code state; do not repeat one on code it has already passed:
   - **Merging into `develop`:** re-run verification only if the merge result differs from the verified feature branch (`git diff --quiet feat/<short-name> HEAD` fails), which means `develop` moved in the meantime.
   - **PR to `main`:** do not run it locally. `develop` was verified at merge, and the PR's CI (`pr-verify.yml`) runs the full suite on a clean machine.

6. **Enforce SSR-safe Angular code:** Never access `window`, `document`, `localStorage`, or `sessionStorage` directly in component constructors or `ngOnInit`. Wrap browser-only DOM code in `afterNextRender()` or guard it with `isPlatformBrowser(this.platformId)`.
7. **Keep comments short and format with Prettier.** A comment is one line, two only if absolutely necessary. Run `npm run format` before every commit. Prettier is the only formatter (see [Code Style & Comments](.agents/rules/architecture.md#6-code-style--comments)).

## Branch Workflow

```
feat/* or fix/*  ──(user confirms, merge --no-ff)──▶  develop  ──(PR on request)──▶  main
                                                  develop worker                 production worker
```

1. **Start:** `git fetch origin && git switch -c feat/<short-name> origin/develop`
2. **Work:** commit and push the feature branch (`git push -u origin feat/<short-name>`) after each verified change.
3. **Merge to `develop`. Only after the user confirms:**
   ```bash
   git fetch origin
   git switch develop && git merge --ff-only origin/develop
   git merge --no-ff feat/<short-name>
   # Re-verify only if develop moved since the branch was verified.
   git diff --quiet feat/<short-name> HEAD || (npm run format:check && npm run build && npm test && npx playwright test)
   git push origin develop
   git branch -d feat/<short-name>
   git push origin --delete feat/<short-name>
   ```
   If the merge conflicts, stop and resolve it on the feature branch: merge `origin/develop` into the feature branch, verify, push, then retry.
   **Always delete the feature branch, locally and on `origin`, once `develop` is pushed.** Do not commit anything while `develop` is checked out. Start the next change on a new branch (step 1).
4. **Release to `main`. Only when the user asks:** `gh pr create --base main --head develop --title "<release title>" --body "<filled .github/pull_request_template.md>"`. Do not run verification locally first: the PR's CI runs it. The user reviews and merges it on GitHub.

## Cloudflare Environments

There are no Worker preview deployments. Two Workers build from Git:

| Worker                    | Branch    | Domain                  | Build command           | Deploy command                      | Notes                                      |
| ------------------------- | --------- | ----------------------- | ----------------------- | ----------------------------------- | ------------------------------------------ |
| `portfolio` (production)  | `main`    | `giancarlo-dev.com`     | `npm run build`         | `npx wrangler deploy`               |                                            |
| `portfolio-dev` (develop) | `develop` | `dev.giancarlo-dev.com` | `npm run build:develop` | `npx wrangler deploy --env develop` | Shows a "DEV ENVIRONMENT" badge, top right |

Domains are set as `custom_domain` routes in `wrangler.jsonc` (production also serves `www.giancarlo-dev.com`, which a Cloudflare Redirect Rule sends to the apex), with `workers_dev` and `preview_urls` set to `false` in both Workers. Wrangler treats the config as the source of truth on every deploy: if those keys are missing it turns the `workers.dev` and preview URLs back on. Set the domains and toggles in `wrangler.jsonc`, not in the dashboard. Routes are inherited, so `env.develop` must always declare its own.

The badge is controlled at build time by `src/environments/environment*.ts` through the `develop` configuration in `angular.json`. Never enable it in the default `environment.ts`.

The `develop` configuration also copies `public-develop/_headers`, which sends `X-Robots-Tag: noindex` on every asset so search engines skip `dev.giancarlo-dev.com`. Never copy it into the production build. Every page also has a `<link rel="canonical">` pointing to its production URL.

Each Worker has **non-production branch builds disabled** in its Cloudflare build settings. Each one builds only its own branch. If that setting is turned back on, the Worker runs `npx wrangler preview` on every other branch. That fails on purpose, because `wrangler.jsonc` has no `previews` block. Do not add a `previews` block to make such a check pass. Turn the setting off instead.

## Repository Agent Structure

Read the relevant rule and skill files before starting work:

- **Architecture & Budgets:** [`.agents/rules/architecture.md`](.agents/rules/architecture.md)
- **Feature Developer Skill:** [`.agents/skills/feature-dev.md`](.agents/skills/feature-dev.md)
- **QA & Testing Skill:** [`.agents/skills/qa-tester.md`](.agents/skills/qa-tester.md)
- **PR Auditor Skill:** [`.agents/skills/pr-auditor.md`](.agents/skills/pr-auditor.md)

## Vendor Skills (auto-installed)

Official skill packs loaded from upstream repositories via `npx skills add`. Read the relevant skill on demand when working in its domain:

### Angular (`angular/skills`)

- **[`angular-developer`](.agents/skills/angular-developer/SKILL.md):** Modern Angular best practices — Signals, `linkedSignal`, `resource`, standalone components, `inject()`, control flow (`@if`/`@for`/`@switch`), SSR/prerendering, accessibility (Angular ARIA), forms (Signal Forms, Reactive, Template-driven), routing, animations, component styling, and testing. **Read this skill before writing or reviewing any Angular code.**
- **[`angular-new-app`](.agents/skills/angular-new-app/SKILL.md):** Scaffolding a new Angular project with Angular CLI. _(Not typically needed — this repo already exists.)_

### Bootstrap (`twbs/bootstrap`)

- **[`bootstrap-component`](.agents/skills/bootstrap-component/SKILL.md):** Building Bootstrap 6 component CSS/markup — token maps, base classes, modifiers, theme colors. **Read when creating or styling UI components.**
- **[`bootstrap-component-js`](.agents/skills/bootstrap-component-js/SKILL.md):** Adding interactive JS behavior via `BaseComponent`. Read when wiring up Bootstrap plugins.
- **[`bootstrap-color-system`](.agents/skills/bootstrap-color-system/SKILL.md):** Hues, scales, theme colors, color modes (`light-dark()`), compile-time and runtime overrides. Read when customizing colors or theming.
- **[`bootstrap-utility-api`](.agents/skills/bootstrap-utility-api/SKILL.md):** Adding, modifying, or trimming Bootstrap utility classes. Read when working with the `$utilities` map.
- **[`bootstrap-v6-install`](.agents/skills/bootstrap-v6-install/SKILL.md):** Installing Bootstrap 6 via npm or CDN. _(Already installed in this project.)_
- **[`bootstrap-npm`](.agents/skills/bootstrap-npm/SKILL.md):** npm-based Bootstrap setup.
- **[`bootstrap-v5-v6-migration`](.agents/skills/bootstrap-v5-v6-migration/SKILL.md):** Migration guide from Bootstrap 5 to 6. Read when upgrading or converting legacy markup.
- **[`bootstrap-v4-v6-migration`](.agents/skills/bootstrap-v4-v6-migration/SKILL.md):** Migration guide from Bootstrap 4 to 6.
- _`bootstrap-vite`, `bootstrap-webpack`, `bootstrap-parcel` — bundler-specific setups, not applicable to this Angular/CLI project._

## Tech Stack Summary

- **Framework:** Angular 22 (Standalone Components, Signals, strict TypeScript)
- **UI Library:** Bootstrap 6 (`bootstrap@^6.0.0-alpha.2`) — CSS token maps, theme classes, utility API
- **Rendering & SEO:** `@angular/ssr` with `RenderMode.Prerender` and `"platform": "neutral"` for Cloudflare edge compatibility
- **Hosting:** Cloudflare Workers. Production follows `main` and develop follows `develop` (`wrangler.jsonc` with `env.develop`; assets at `dist/portfolio/browser`).
- **Testing:** Angular unit tests (`ng test --watch=false`) + Playwright E2E & `@axe-core/playwright` accessibility checks (`tests/`)
