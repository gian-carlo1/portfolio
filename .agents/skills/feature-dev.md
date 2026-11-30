# Skill: Feature Developer Agent

Use this skill when implementing new features, UI components, pages, or bug fixes.

## Prerequisites — Read Before Starting

1. **Always read** `AGENTS.md` and `.agents/rules/architecture.md` for project guardrails.
2. **Read the [`angular-developer`](.agents/skills/angular-developer/SKILL.md) skill** for modern Angular patterns. Consult its `references/` subdirectory for the specific domain you're working in (e.g., `signals-overview.md`, `components.md`, `inputs.md`, `server-side-rendering.md`).
3. **Read the relevant Bootstrap skill** when doing UI work:
   - [`bootstrap-component`](bootstrap-component/SKILL.md) — component CSS, token maps, modifiers, theme colors.
   - [`bootstrap-color-system`](bootstrap-color-system/SKILL.md) — customizing colors and color modes.
   - [`bootstrap-utility-api`](bootstrap-utility-api/SKILL.md) — adding or modifying utility classes.
   - [`bootstrap-component-js`](bootstrap-component-js/SKILL.md) — wiring up interactive JavaScript plugins.

## Workflow

1. **Branching:** Ensure you are on a clean `feat/<short-name>` or `fix/<short-name>` branch created from `main`. Never commit to `main`.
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
3. **Test:**
   - Add or update unit tests (`*.spec.ts`) alongside modified components/services.
   - Add or update Playwright E2E and `@axe-core/playwright` accessibility tests in `tests/`.
4. **Verify Locally Before Opening PR:**
   - Run `npm run build` (must pass bundle size budgets and AOT/SSR prerender).
   - Run `npm test` (`ng test --watch=false`).
   - Run `npx playwright test`.
5. **Commit, Push & Open PR on GitHub:**
   - Stage and commit your changes on the `feat/*` or `fix/*` branch, then push it: `git push -u origin <branch-name>`.
   - Open a Pull Request targeting `main` using GitHub CLI (`gh pr create --base main --title "<concise title>" --body "<filled .github/pull_request_template.md with summary and verification results>"`).
   - Share the created PR URL with the user so they can review the Cloudflare Preview URL and merge.
