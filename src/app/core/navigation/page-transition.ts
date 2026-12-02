import { DOCUMENT } from '@angular/common';
import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ViewTransitionInfo } from '@angular/router';

/** The route config of the deepest active route. */
function leafRoute(snapshot: ActivatedRouteSnapshot) {
  let route = snapshot;
  while (route.firstChild) {
    route = route.firstChild;
  }
  return route.routeConfig;
}

/** Page changes animate (styles.scss); same-page and reduced-motion navigations skip it. */
export function onPageTransition({ transition, from, to }: ViewTransitionInfo): void {
  const reduceMotion = inject(DOCUMENT).defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || leafRoute(from) === leafRoute(to)) {
    transition.skipTransition();
  }
}
