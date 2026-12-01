import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { CopyToClipboardDirective } from '../../shared/copy-to-clipboard/copy-to-clipboard.directive';
import { IconComponent } from '../../shared/icon/icon.component';

/** Full-screen hero: avatar, role badge, name (the page's single `<h1>`), and quick contact actions. */
@Component({
  selector: 'section[appHeroSection]',
  imports: [CopyToClipboardDirective, IconComponent],
  templateUrl: './hero-section.component.html',
  styleUrl: './hero-section.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    id: 'home',
    class: 'hero-section',
    'aria-labelledby': 'hero-heading',
  },
})
export class HeroSectionComponent {
  protected readonly profile = PORTFOLIO_PROFILE;
}
