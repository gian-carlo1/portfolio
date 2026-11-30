# AGENTS.md

Universal repository instructions for all AI coding agents (local CLI/IDE agents and GitHub Actions CI agents).

## Hard Rules (Non-Negotiable)

1. **Never commit directly to `main`.** Always create and work on a `feat/*` or `fix/*` branch, and open a Pull Request targeting `main`.
2. **Never force-push or deploy to production directly.** Production deployment is handled deterministically by Cloudflare Workers/Pages when a PR is approved and merged into `main`.
3. **Run verification before opening a PR:**
   - `npm run build` (`ng build --configuration production`)
   - `npm test` (`ng test --watch=false`)
   - `npx playwright test` (E2E & accessibility checks)
4. **Enforce SSR-safe Angular code:** Never access `window`, `document`, `localStorage`, or `sessionStorage` directly in component constructors or `ngOnInit`. Wrap browser-only DOM code in `afterNextRender()` or guard it with `isPlatformBrowser(this.platformId)`.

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
- **Hosting & Previews:** Cloudflare (`wrangler.jsonc`, assets at `dist/portfolio/browser`)
- **Testing:** Angular unit tests (`ng test --watch=false`) + Playwright E2E & `@axe-core/playwright` accessibility checks (`tests/`)
