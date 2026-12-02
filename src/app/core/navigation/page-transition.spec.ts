import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Route, ViewTransitionInfo } from '@angular/router';
import { onPageTransition } from './page-transition';

describe('onPageTransition', () => {
  const home: Route = { path: '' };
  const story: Route = { path: 'how-its-built' };

  function snapshot(leaf: Route): ActivatedRouteSnapshot {
    return { firstChild: { firstChild: null, routeConfig: leaf } } as unknown as ActivatedRouteSnapshot;
  }

  function run(from: Route, to: Route, reduceMotion = false): jasmine.Spy {
    spyOn(window, 'matchMedia').and.returnValue({ matches: reduceMotion } as MediaQueryList);
    const skipTransition = jasmine.createSpy('skipTransition');
    const info = { transition: { skipTransition }, from: snapshot(from), to: snapshot(to) };
    TestBed.runInInjectionContext(() => onPageTransition(info as unknown as ViewTransitionInfo));
    return skipTransition;
  }

  it('should animate a change of page', () => {
    expect(run(home, story)).not.toHaveBeenCalled();
  });

  it('should skip navigations that stay on the same page', () => {
    expect(run(home, home)).toHaveBeenCalled();
  });

  it('should skip when the visitor prefers reduced motion', () => {
    expect(run(home, story, true)).toHaveBeenCalled();
  });
});
