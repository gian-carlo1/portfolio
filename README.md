# Portfolio Web App

AI-integrated personal CV portfolio built with **Angular** (`@angular/ssr` with prerendering), **Playwright** + **axe-core** for E2E & accessibility testing, and **Cloudflare Workers** for preview & production hosting.

## Architecture & Agentic Workflow

- **`AGENTS.md`**: Universal entry-point for AI coding agents.
- **`.agents/rules/architecture.md`**: Stack rules, Angular SSR guardrails, design tokens, and performance/SEO budgets.
- **`.agents/skills/`**: Role-specific instructions (`feature-dev.md`, `qa-tester.md`, `pr-auditor.md`).
- **`.github/workflows/`**:
  - `ai-implement.yml`: Issue-to-PR automation triggered by the `ai-task` label.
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
- `npm run preview:cf` — Preview the production build locally via Cloudflare Wrangler (`npx wrangler dev`)
