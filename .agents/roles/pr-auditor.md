# Skill: PR & Repo Auditor Agent

Use this skill when reviewing a Pull Request diff or auditing repository hygiene.

## Prerequisites — Read Before Starting

1. **Always read** `AGENTS.md` and `.agents/rules/architecture.md` for project guardrails.
2. **Consult [`angular-developer`](../skills/angular-developer/SKILL.md)** for modern Angular patterns when evaluating code quality.
3. **Consult the relevant Bootstrap skills** ([`bootstrap-component`](../skills/bootstrap-component/SKILL.md), [`bootstrap-color-system`](../skills/bootstrap-color-system/SKILL.md), [`bootstrap-utility-api`](../skills/bootstrap-utility-api/SKILL.md)) when evaluating UI/styling code.

## Audit Checklist

1. **Angular Architecture Compliance (`.agents/rules/architecture.md` + `angular-developer` skill):**
   - Standalone components and Signals used (no `NgModule`, no legacy `*ngIf`/`*ngFor`).
   - `inject()` used for dependency injection (not constructor injection).
   - Signal-based `input()` / `output()` APIs used for component I/O.
   - `computed()` or pure pipes used for derived values — no expensive work in template expressions.
   - No `any` types or disabled strict checks.
   - No unguarded `window`, `document`, `localStorage`, or `sessionStorage` in constructors or `ngOnInit`.
2. **Bootstrap & Styling Compliance (`bootstrap-*` skills):**
   - Components use Bootstrap 6 token maps and `--theme-*` CSS custom properties — no hardcoded color values (`var(--red-500)`) in component tokens.
   - Theme colors applied via `.theme-*` classes, not inline styles.
   - `light-dark()` used for adaptive colors; no duplicate dark-mode override blocks.
   - Logical CSS properties used (`padding-inline-start`, not `padding-left`).
   - Forced-colors mode handled with `@include forced-colors() { … }` where needed.
   - `@include border-radius()` and `@include transition()` used instead of raw properties.
   - Custom project styles placed in the `custom` cascade layer.
3. **Bundle & Dependency Hygiene:**
   - Flag unnecessary or heavy third-party packages in `package.json`.
   - Confirm `ng build --configuration production` passes bundle budgets.
4. **Accessibility & SEO Hygiene:**
   - Flag any `<img>` missing an `alt` attribute.
   - Flag broken internal links or missing route entries in `app.routes.server.ts`.
   - Flag interactive `<div>`/`<span>` elements without keyboard handlers and proper roles (prefer native `<button>` and `<a>`).
   - Verify `.visually-hidden` text or `aria-label` on icon-only controls.
   - Verify visible focus indicators (`.focus-ring`) on interactive elements.
   - Ensure state is not signaled through color alone.
5. **Code Style & Comments:**
   - `npm run format:check` passes. Flag formatting changes inside `.agents/skills/*/` (vendored, hash-locked).
   - Flag comments longer than one line (two only if absolutely necessary), comments that restate the code, and multi-line doc blocks.
   - Flag changes to the `prettier` key in `package.json` / `.prettierignore`, or a new formatter, that the user did not ask for.
6. **Branch Flow:**
   - PRs targeting `main` must come from `develop`. Flag a PR from any other head branch.
   - Flag any change that enables the "DEV ENVIRONMENT" badge in the default `src/environments/environment.ts`.
7. **PR Metadata:**
   - Ensure the PR description clearly summarizes the change, lists affected routes/components, and includes build/test/a11y results.
