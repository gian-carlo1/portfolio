# Portfolio Web App

AI-integrated personal CV portfolio built with **Angular** (`@angular/ssr` with prerendering), **Playwright** + **axe-core** for E2E & accessibility testing, and **Cloudflare Workers** for hosting (production worker follows `main`, develop worker follows `develop`).

## Branch Flow

`feat/*` / `fix/*` → merged into `develop` (no PR, after confirmation) → PR from `develop` into `main` (on request). See [`AGENTS.md`](AGENTS.md#branch-workflow).

## Architecture & Agentic Workflow

- **`AGENTS.md`**: Universal entry-point for AI coding agents.
- **`.agents/rules/architecture.md`**: Stack rules, Angular SSR guardrails, design tokens, and performance/SEO budgets.
- **`.agents/roles/`**: Role-specific instructions (`feature-dev.md`, `qa-tester.md`, `pr-auditor.md`).
- **`.agents/skills/`**: Vendor skill packs, installed with `npx skills add` and pinned in `skills-lock.json`.
- **`e2e/`**: Playwright E2E and axe-core accessibility tests.
- **`deploy/develop/`**: Files added only to the develop build (`_headers` with `noindex`, `robots.txt` blocking all crawlers).
- **`.github/workflows/`**:
  - `ai-implement.yml`: Issue-to-feature-branch automation triggered by the `ai-task` label.
  - `pr-verify.yml`: Runs `ng build --configuration production`, `ng test --watch=false`, `npx playwright test`, and PR audit checks.

## Local Development

> **Prerequisite:** Node.js LTS (v20+ or v22+) and npm.

```bash
npm install
npx playwright install --with-deps chromium
```

### Common Commands

- `npm start` — Start the local Angular dev server (`ng serve`)
- `npm run build` — Production build with bundle budgets (`ng build --configuration production`)
- `npm test` — Run unit tests (`ng test --watch=false`)
- `npm run test:e2e` — Run Playwright E2E and axe-core accessibility tests (`npx playwright test`)
- `npm run build:develop` — Production build for the develop worker, with the "DEV ENVIRONMENT" badge (`ng build --configuration production,develop`)
- `npm run preview:cf` — Preview the production build locally via Cloudflare Wrangler (`npx wrangler dev`)
- `npm run assets:render` — After `npm run build`, renders `public/Gian-Carlo-Guidotti-CV.pdf` (from `/cv`), `public/og-image.png` and `public/apple-touch-icon.png`. Rerun it, then rebuild, whenever the CV data changes. Set `CHROMIUM_PATH` to use a system Chromium (this also works for `npx playwright test`).
- `npm run story:history` — Refresh the git history and test counts shown on `/how-its-built` (`src/app/data/build-story-history.ts`) from `origin/develop`
