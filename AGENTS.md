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

## Tech Stack Summary

- **Framework:** Angular (Standalone Components, Signals, strict TypeScript)
- **Rendering & SEO:** `@angular/ssr` with `RenderMode.Prerender` and `"platform": "neutral"` for Cloudflare edge compatibility
- **Hosting & Previews:** Cloudflare (`wrangler.jsonc`, assets at `dist/portfolio/browser`)
- **Testing:** Angular unit tests (`ng test --watch=false`) + Playwright E2E & `@axe-core/playwright` accessibility checks (`tests/`)
