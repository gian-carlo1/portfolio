# Skill: Feature Developer Agent

Use this skill when implementing new features, UI components, pages, or bug fixes.

## Workflow

1. **Read Rules:** Review `AGENTS.md` and `.agents/rules/architecture.md`.
2. **Branching:** Ensure you are on a clean `feat/<short-name>` or `fix/<short-name>` branch created from `main`. Never commit to `main`.
3. **Implement:**
   - Create standalone Angular components under `src/app/` using Signals and strict TypeScript.
   - Ensure SSR safety (`afterNextRender()` / `isPlatformBrowser()` for any DOM/browser APIs).
   - Keep semantic HTML, keyboard navigation, ARIA attributes, and image `alt` texts intact.
   - Update `src/app/app.routes.ts` and `src/app/app.routes.server.ts` (`RenderMode.Prerender`) if adding new routes.
4. **Test:**
   - Add or update unit tests (`*.spec.ts`) alongside modified components/services.
   - Add or update Playwright E2E and `@axe-core/playwright` accessibility tests in `tests/`.
5. **Verify Locally Before Opening PR:**
   - Run `npm run build` (must pass bundle size budgets and AOT/SSR prerender).
   - Run `npm test` (`ng test --watch=false`).
   - Run `npx playwright test`.
6. **Commit, Push & Open PR on GitHub:**
   - Stage and commit your changes on the `feat/*` or `fix/*` branch, then push it: `git push -u origin <branch-name>`.
   - Open a Pull Request targeting `main` using GitHub CLI (`gh pr create --base main --title "<concise title>" --body "<filled .github/pull_request_template.md with summary and verification results>"`).
   - Share the created PR URL with the user so they can review the Cloudflare Preview URL and merge.
