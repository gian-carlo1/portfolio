# Architecture, Stack Rules & Budgets

> **Vendor skill references:** For detailed, up-to-date API guidance consult the installed vendor skills in `.agents/skills/`. The rules below are project-level guardrails that complement those skills.

## 1. Framework & Angular Guardrails

_Canonical reference: [`.agents/skills/angular-developer/SKILL.md`](../skills/angular-developer/SKILL.md) and its `references/` directory._

- **Standalone Components Only:** Do not introduce `NgModule`. All components, directives, and pipes must be `standalone: true` (default in modern Angular).
- **Angular Signals:** Prefer `signal()`, `computed()`, and `effect()` for component and service state. Use `input()` / `output()` signal-based APIs. For dependent state use `linkedSignal()`; for async data fetching use `resource()` / `httpResource()`.
- **Dependency Injection:** Use the `inject()` function instead of constructor injection.
- **Strict TypeScript:** `strict: true`, `noImplicitOverride: true`, `strictTemplates: true`. Avoid `any`.
- **Control Flow:** Use Angular built-in control flow (`@if`, `@for` with `track`, `@switch`) instead of `*ngIf` / `*ngFor`.
- **Forms:** Prefer Signal Forms for new forms (Angular v22+). See [`angular-developer/references/signal-forms.md`](../skills/angular-developer/references/signal-forms.md).
- **Naming Conventions:** Follow the Angular v20+ "Intent over Role" naming style. See [`angular-developer/references/naming-conventions.md`](../skills/angular-developer/references/naming-conventions.md).
- **Template Efficiency:** Avoid expensive work in template expressions (filtering, sorting, building arrays). Derive values with `computed()`, a pure pipe, or a child component.

## 2. SSR & Cloudflare Edge Compatibility

_Canonical reference: [`angular-developer/references/server-side-rendering.md`](../skills/angular-developer/references/server-side-rendering.md) and [`angular-developer/references/rendering-strategies.md`](../skills/angular-developer/references/rendering-strategies.md)._

- **Prerendering:** Portfolio routes must use `RenderMode.Prerender` in `src/app/app.routes.server.ts` so static HTML is generated at build time for SEO and social/recruiter link previews.
- **Neutral Platform:** `angular.json` sets `"platform": "neutral"` for SSR so the server bundle avoids Node-only APIs and runs cleanly on Cloudflare Workers.
- **Browser-Only APIs:**
  - Forbidden in constructors, field initializers, and `ngOnInit`: direct references to `window`, `document`, `navigator`, `localStorage`, `sessionStorage`.
  - Allowed patterns: `afterNextRender(() => { ... })` or `if (isPlatformBrowser(this.platformId)) { ... }`.

## 3. Design Tokens & Styling

_Canonical references: [`bootstrap-component`](../skills/bootstrap-component/SKILL.md), [`bootstrap-color-system`](../skills/bootstrap-color-system/SKILL.md), [`bootstrap-utility-api`](../skills/bootstrap-utility-api/SKILL.md), and [`angular-developer/references/component-styling.md`](../skills/angular-developer/references/component-styling.md)._

- **Bootstrap 6 tokens:** Use Bootstrap's CSS custom-property token maps for colors, spacing, radii, and typography. Override via `$*-tokens` maps at compile time or CSS custom properties at runtime.
- **Theme classes:** Apply `.theme-primary`, `.theme-danger`, etc. on elements. Components read `--theme-*` with neutral fallbacks (`var(--theme-bg-subtle, var(--bg-1))`).
- **Color modes:** Bootstrap 6 uses `light-dark()` pairs resolved by `color-scheme`. Use `[data-bs-theme="dark"]`/`[data-bs-theme="light"]` for per-subtree overrides.
- **Component styles:** Follow Angular's view encapsulation; use the `custom` cascade layer for project-level Bootstrap overrides (after `components`, before `helpers` and `utilities`).
- **Utilities:** Prefer Bootstrap utility classes (`.d-flex`, `.gap-2`, `.p-3`, `.rounded-3`) over hand-written CSS when they suffice.
- Support accessible contrast ratios (WCAG 2.1 AA minimum: 4.5:1 for normal text, 3:1 for large text).
- Support `prefers-reduced-motion: reduce` for all animations and transitions.
- Use forced-colors-safe patterns (`@include forced-colors() { … }`) for Windows high-contrast mode.
- Use logical properties (`padding-inline-start`, `margin-block-end`) for RTL support.

## 4. Performance, SEO & Bundle Size Budgets

- **Angular Budgets (`angular.json`):**
  - Initial JS bundle: warning at `500kB`, error at `1MB`.
  - Component styles: warning at `4kB`, error at `8kB`.
- **No Bloated Dependencies:** Do not install heavy UI libraries or utility packages when Bootstrap utilities or native CSS suffice.
- **SEO & Semantics:**
  - Every page must have a unique `<title>`, meta description, semantic landmarks (`<header>`, `<main>`, `<nav>`, `<footer>`), and single `<h1>`.
  - Every `<img>` must have a meaningful `alt` attribute (or `alt=""` if purely decorative).
  - All interactive elements must be keyboard-accessible with visible focus indicators.

## 5. Accessibility (a11y)

_Canonical reference: [`angular-developer/references/angular-aria.md`](../skills/angular-developer/references/angular-aria.md)._

- Use Angular ARIA headless components (Accordion, Listbox, Combobox, Menu, Tabs, Toolbar, Tree, Grid) when building custom interactive widgets that need robust keyboard and screen reader support.
- Use Bootstrap's `.visually-hidden` for icon-only controls' accessible names.
- Never signal state through color alone; pair with text, an icon, or an ARIA attribute.
- Ensure visible `.focus-ring` on all interactive elements.

## 6. Code Style & Comments

- **Comment length:** One line per comment. Use two lines only when one cannot carry a needed caveat (e.g. "Browser-only: call inside `afterNextRender`").
- **Comment content:** Explain why, or a non-obvious constraint. Do not restate what the code says. No bullet lists, examples, or history ("as before the split") in comments.
- **Comment form:** `/** … */` on one line for declarations, `//` for inline notes in TS, `/* … */` in SCSS, `//` in `wrangler.jsonc`.
- **Formatter:** Prettier is the only formatter. Its settings live in the `prettier` key of `package.json` (120 columns, single quotes, Angular parser for templates). Do not change them, or add another formatter, unless the user asks.
- **Before committing:** Run `npm run format`. `npm run format:check` must pass, and CI runs it on every PR.
- **Ignored files:** `.prettierignore` skips lockfiles and the vendored skill packs in `.agents/skills/*/`. Never format those: `skills-lock.json` pins their content hashes.
