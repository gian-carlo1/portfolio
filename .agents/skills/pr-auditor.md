# Skill: PR & Repo Auditor Agent

Use this skill when reviewing a Pull Request diff or auditing repository hygiene.

## Audit Checklist

1. **Architecture Compliance (`.agents/rules/architecture.md`):**
   - Standalone components and Signals used (no `NgModule`, no legacy `*ngIf`/`*ngFor`).
   - No `any` types or disabled strict checks.
   - No unguarded `window`, `document`, `localStorage`, or `sessionStorage` in constructors or `ngOnInit`.
2. **Bundle & Dependency Hygiene:**
   - Flag unnecessary or heavy third-party packages in `package.json`.
   - Confirm `ng build --configuration production` passes bundle budgets.
3. **Accessibility & SEO Hygiene:**
   - Flag any `<img>` missing an `alt` attribute.
   - Flag broken internal links or missing route entries in `app.routes.server.ts`.
   - Flag interactive `<div>`/`<span>` elements without keyboard handlers and proper roles (prefer native `<button>` and `<a>`).
4. **PR Metadata:**
   - Ensure the PR description clearly summarizes the change, lists affected routes/components, and includes build/test/a11y results.
