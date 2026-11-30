# Architecture, Stack Rules & Budgets

## 1. Framework & Angular Guardrails

- **Standalone Components Only:** Do not introduce `NgModule`. All components, directives, and pipes must be `standalone: true` (default in modern Angular).
- **Angular Signals:** Prefer `signal()`, `computed()`, and `effect()` for component and service state. Use `input()` / `output()` signal-based APIs where appropriate.
- **Strict TypeScript:** `strict: true`, `noImplicitOverride: true`, `strictTemplates: true`. Avoid `any`.
- **Control Flow:** Use Angular built-in control flow (`@if`, `@for` with `track`, `@switch`) instead of `*ngIf` / `*ngFor`.

## 2. SSR & Cloudflare Edge Compatibility

- **Prerendering:** Portfolio routes must use `RenderMode.Prerender` in `src/app/app.routes.server.ts` so static HTML is generated at build time for SEO and social/recruiter link previews.
- **Neutral Platform:** `angular.json` sets `"platform": "neutral"` for SSR so the server bundle avoids Node-only APIs and runs cleanly on Cloudflare Workers.
- **Browser-Only APIs:**
  - Forbidden in constructors, field initializers, and `ngOnInit`: direct references to `window`, `document`, `navigator`, `localStorage`, `sessionStorage`.
  - Allowed patterns: `afterNextRender(() => { ... })` or `if (isPlatformBrowser(this.platformId)) { ... }`.

## 3. Design Tokens & Styling

- Use CSS custom properties (design tokens) defined in `src/styles.scss` for colors, typography, spacing, and radii.
- Support accessible contrast ratios (WCAG 2.1 AA minimum: 4.5:1 for normal text, 3:1 for large text).
- Support `prefers-reduced-motion: reduce` for all animations and transitions.

## 4. Performance, SEO & Bundle Size Budgets

- **Angular Budgets (`angular.json`):**
  - Initial JS bundle: warning at `500kB`, error at `1MB`.
  - Component styles: warning at `4kB`, error at `8kB`.
- **No Bloated Dependencies:** Do not install heavy UI libraries or utility packages when native CSS or lightweight Angular code suffices.
- **SEO & Semantics:**
  - Every page must have a unique `<title>`, meta description, semantic landmarks (`<header>`, `<main>`, `<nav>`, `<footer>`), and single `<h1>`.
  - Every `<img>` must have a meaningful `alt` attribute (or `alt=""` if purely decorative).
  - All interactive elements must be keyboard-accessible with visible focus indicators.
