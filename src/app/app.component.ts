import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SiteFooterComponent } from './layout/site-footer/site-footer.component';
import { ScrollTopComponent } from './layout/scroll-top/scroll-top.component';
import { SiteHeaderComponent } from './layout/site-header/site-header.component';

/** App shell: shared header, footer and back-to-top button around the routed page, which renders the `<main>` landmark. */
@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SiteHeaderComponent, SiteFooterComponent, ScrollTopComponent],
  templateUrl: './app.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {}
