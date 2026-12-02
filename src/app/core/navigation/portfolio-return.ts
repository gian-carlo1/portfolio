import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Directive, inject, Injectable, PLATFORM_ID } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { filter } from 'rxjs';

/** Where a Back link lands when the visitor never scrolled the portfolio (e.g. opened the story directly). */
export const PORTFOLIO_RETURN_FALLBACK = '/#work';

const isHome = (url: string): boolean => url.split(/[?#]/)[0] === '/';

/** Remembers the portfolio's scroll position when leaving it, so Back links return to the same spot. */
@Injectable({ providedIn: 'root' })
export class PortfolioReturnService {
  private readonly router = inject(Router);
  private readonly view = isPlatformBrowser(inject(PLATFORM_ID)) ? inject(DOCUMENT).defaultView : null;
  private savedY: number | null = null;
  private pendingY: number | null = null;

  constructor() {
    this.router.events.pipe(filter((event) => event instanceof NavigationStart)).subscribe((event) => {
      if (this.view && isHome(this.router.url) && !isHome(event.url)) {
        this.savedY = this.view.scrollY;
      }
    });
  }

  /** Opens the portfolio at the remembered position, or at the fallback section. */
  returnToPortfolio(): void {
    if (this.savedY === null) {
      void this.router.navigateByUrl(PORTFOLIO_RETURN_FALLBACK);
      return;
    }
    this.pendingY = this.savedY;
    // The home page restores the position itself once rendered.
    void this.router.navigateByUrl('/', { scroll: 'manual' });
  }

  /** Called by the home page after render: applies a position a Back link asked for. Browser-only. */
  restore(): void {
    if (this.view && this.pendingY !== null) {
      this.view.scrollTo({ top: this.pendingY, behavior: 'instant' });
    }
    this.pendingY = null;
  }
}

/** Link back to the portfolio that lands where the visitor left it; modified clicks keep the plain href. */
@Directive({
  selector: 'a[appPortfolioReturn]',
  host: { href: PORTFOLIO_RETURN_FALLBACK, '(click)': 'onClick($event)' },
})
export class PortfolioReturnLinkDirective {
  private readonly portfolioReturn = inject(PortfolioReturnService);

  protected onClick(event: MouseEvent): void {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    this.portfolioReturn.returnToPortfolio();
  }
}
