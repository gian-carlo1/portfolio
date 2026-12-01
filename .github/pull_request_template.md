## Summary

<!-- Briefly describe what this PR changes and why. -->

## Related Issue

Closes #

## Changes Made

- <!-- List key components, routes, or config files modified -->

## Verification Checklist

- [ ] `npm run format:check` (Prettier) passes
- [ ] Comments are one line (two only if absolutely necessary)
- [ ] `npm run build` (`ng build --configuration production`) passes within bundle budgets
- [ ] `npm test` (`ng test --watch=false`) passes
- [ ] `npx playwright test` (E2E & `@axe-core/playwright` accessibility) passes
- [ ] No unguarded browser-only globals (`window`, `document`, `localStorage`) in constructors or `ngOnInit`
- [ ] All new/updated `<img>` tags include descriptive `alt` attributes
- [ ] PR is from `develop` to `main`
- [ ] Checked the changes on the develop worker (shows the "DEV ENVIRONMENT" badge)
