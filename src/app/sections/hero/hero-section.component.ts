import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BUILD_STORY_PATH } from '../../data/build-story-content';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { CopyToClipboardDirective } from '../../shared/copy-to-clipboard/copy-to-clipboard.directive';
import { IconComponent } from '../../shared/icon/icon.component';

/** Full-screen hero with the page's single `<h1>`, the case-study link and quick contact actions. */
@Component({
  selector: 'section[appHeroSection]',
  imports: [RouterLink, CopyToClipboardDirective, IconComponent],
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
  protected readonly storyPath = BUILD_STORY_PATH;
}
