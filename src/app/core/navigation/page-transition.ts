import { DOCUMENT } from '@angular/common';
import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ViewTransitionInfo } from '@angular/router';

/** The page shown by the deepest active route; the same in every language. */
function leafPage(snapshot: ActivatedRouteSnapshot): unknown {
  let route = snapshot;
  while (route.firstChild) {
    route = route.firstChild;
  }
  return route.routeConfig?.data?.['page'] ?? route.routeConfig;
}

/** Page changes animate (styles.scss); same-page, language-switch and reduced-motion navigations skip it. */
export function onPageTransition({ transition, from, to }: ViewTransitionInfo): void {
  const reduceMotion = inject(DOCUMENT).defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || leafPage(from) === leafPage(to)) {
    transition.skipTransition();
  }
}
