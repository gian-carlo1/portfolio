# Skill: QA & Tester Agent

Use this skill when writing or running unit, E2E, and accessibility tests, or when verifying a Pull Request.

## Verification Order

Always run checks in this exact order:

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

- **Unit Tests (`*.spec.ts`):** Test behavior and rendered DOM rather than private implementation details. Mock browser-only APIs if needed.
- **Playwright Tests (`tests/*.spec.ts`):**
  - Assert meaningful user-visible outcomes (headings, navigation, filter states, keyboard focus).
  - Run `new AxeBuilder({ page }).analyze()` and assert `violations` is empty (or document any justified exclusions).
  - Check that no console errors or uncaught page errors occur during navigation.
