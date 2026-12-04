# Skill: QA & Tester Agent

Use this skill when writing or running unit, E2E, and accessibility tests, or when verifying a Pull Request.

## Prerequisites — Read Before Starting

1. **Always read** `AGENTS.md` and `.agents/rules/architecture.md` for project guardrails.
2. **Read the Angular testing references** in the [`angular-developer`](../skills/angular-developer/SKILL.md) skill:
   - [`testing-fundamentals.md`](../skills/angular-developer/references/testing-fundamentals.md) — unit testing best practices, async patterns, `TestBed`.
   - [`component-harnesses.md`](../skills/angular-developer/references/component-harnesses.md) — robust component interaction patterns.
   - [`router-testing.md`](../skills/angular-developer/references/router-testing.md) — testing navigation with `RouterTestingHarness`.
   - [`e2e-testing.md`](../skills/angular-developer/references/e2e-testing.md) — end-to-end test setup and patterns.

## Verification Order

Always run checks in this exact order:

0. **Formatting:**
   `npm run format:check`
   - Verifies every file matches the Prettier config. Fix with `npm run format`.
1. **Production Build & Budgets:**
   `npm run build` (`ng build --configuration production`)
   - Verifies strict TypeScript, AOT compilation, `@angular/ssr` prerendering, and bundle size budgets.
2. **Unit Tests:**
   `npm test` (`ng test --watch=false`)
   - Verifies component logic, Signals state, and service behavior.
3. **E2E & Accessibility Tests:**
   `npx playwright test`
   - Verifies rendered routes, interactive flows, keyboard navigation, and zero critical/serious violations via `@axe-core/playwright`.

## Test Authoring Guidelines

- **Unit Tests (`*.spec.ts`):**
  - Test behavior and rendered DOM rather than private implementation details. Mock browser-only APIs if needed.
  - Use `TestBed` and signal-based patterns as described in the Angular testing references.
  - Use Component Harnesses for robust interaction testing when available.
- **Playwright Tests (`e2e/*.spec.ts`):**
  - Put each test in the spec file for its area (`home`, `hiring`, `mobile`, `case-study`, `languages`, `contact`). Import `test`, `expect` and the shared helpers from `e2e/support.ts`, never from `@playwright/test` directly, so the Turnstile stub applies.
  - Never wait a fixed time (`page.waitForTimeout`) for something to happen; only `swipe` uses one, to pace touch input. Wait for the condition instead: web-first assertions, `expect.poll`, `waitForTransitionsToSettle` or `waitForScrollToSettle`.
  - Assert meaningful user-visible outcomes (headings, navigation, filter states, keyboard focus).
  - Run `new AxeBuilder({ page }).analyze()` and assert `violations` is empty (or document any justified exclusions).
  - Check that no console errors or uncaught page errors occur during navigation.
  - Verify Bootstrap theme-class rendering (e.g., `.theme-primary` elements render correctly in both color modes).
  - Test with `prefers-reduced-motion: reduce` to ensure animations degrade gracefully.
