# Skill: Feature Developer Agent

Use this skill when implementing new features, UI components, pages, or bug fixes.

## Prerequisites — Read Before Starting

1. **Always read** `AGENTS.md` and `.agents/rules/architecture.md` for project guardrails.
2. **Read the [`angular-developer`](../skills/angular-developer/SKILL.md) skill** for modern Angular patterns. Consult its `references/` subdirectory for the specific domain you're working in (e.g., `signals-overview.md`, `components.md`, `inputs.md`, `server-side-rendering.md`).
3. **Read the relevant Bootstrap skill** when doing UI work:
   - [`bootstrap-component`](../skills/bootstrap-component/SKILL.md) — component CSS, token maps, modifiers, theme colors.
   - [`bootstrap-color-system`](../skills/bootstrap-color-system/SKILL.md) — customizing colors and color modes.
   - [`bootstrap-utility-api`](../skills/bootstrap-utility-api/SKILL.md) — adding or modifying utility classes.
   - [`bootstrap-component-js`](../skills/bootstrap-component-js/SKILL.md) — wiring up interactive JavaScript plugins.

## Workflow

1. **Branching:** Make sure you are on a clean `feat/<short-name>` or `fix/<short-name>` branch created from `origin/develop`. Never commit or push directly to `develop` or `main`.
2. **Implement:**
   - Create standalone Angular components under `src/app/` using Signals and strict TypeScript.
   - Use `inject()` for dependency injection (not constructor injection).
   - Use signal-based `input()` / `output()` APIs for component I/O.
   - Use `computed()` or pure pipes for derived template values — never expensive work in template expressions.
   - Ensure SSR safety (`afterNextRender()` / `isPlatformBrowser()` for any DOM/browser APIs).
   - Use Bootstrap 6 token maps, theme classes (`.theme-primary`, `.theme-danger`, etc.), and utility classes for styling. Place project-level overrides in the `custom` cascade layer.
   - Use `light-dark()` pairs for adaptive color values; use `[data-bs-theme]` for per-subtree color mode overrides.
   - Use logical CSS properties (`padding-inline-start`, `margin-block-end`) for RTL support.
   - Keep semantic HTML, keyboard navigation, ARIA attributes, and image `alt` texts intact. Use Bootstrap's `.visually-hidden` for accessible names on icon-only controls.
   - For custom interactive widgets, consider Angular ARIA headless components (see `angular-developer/references/angular-aria.md`).
   - Update `src/app/app.routes.ts` and `src/app/app.routes.server.ts` (`RenderMode.Prerender`) if adding new routes.
   - Keep comments to one line (two only if absolutely necessary), explaining why rather than what. See [`architecture.md` → Code Style & Comments](../rules/architecture.md#6-code-style--comments).
3. **Test:**
   - Add or update unit tests (`*.spec.ts`) alongside modified components/services.
   - Add or update Playwright E2E and `@axe-core/playwright` accessibility tests in `e2e/`.
4. **Verify Locally:**
   - Run `npm run format` (Prettier), then confirm `npm run format:check` passes.
   - Run `npm run build` (must pass bundle size budgets and AOT/SSR prerender).
   - Run `npm test` (`ng test --watch=false`).
   - Run `npx playwright test`. While iterating, run only the affected file (`npx playwright test e2e/mobile.spec.ts`) or `npx playwright test --only-changed=origin/develop`; run the full suite before committing.
5. **Commit & Push the Feature Branch:**
   - Commit your changes on the `feat/*` or `fix/*` branch and push it: `git push -u origin <branch-name>`. Do this after every verified change, without waiting to be asked.
   - Tell the user the change is ready and ask whether to merge it into `develop`.
6. **Merge into `develop`. Only after the user confirms. No PR:**
   - Follow the merge steps in [`AGENTS.md` → Branch Workflow](../../AGENTS.md#branch-workflow): fast-forward local `develop` to `origin/develop`, `git merge --no-ff <branch-name>`, re-run verification only if the merge result differs from the verified branch (`git diff --quiet <branch-name> HEAD` fails), then `git push origin develop`.
   - Delete the merged branch right after the push: `git branch -d <branch-name>` and `git push origin --delete <branch-name>`. Start any further work on a new branch from `origin/develop`.
   - The develop Cloudflare worker redeploys automatically. Its pages show the "DEV ENVIRONMENT" badge.
7. **Release to `main`. Only when the user explicitly asks:**
   - Open a PR from `develop` to `main`: `gh pr create --base main --head develop --title "<release title>" --body "<filled .github/pull_request_template.md>"`.
   - Share the PR URL. The user reviews and merges it, and the production worker deploys from `main`.
