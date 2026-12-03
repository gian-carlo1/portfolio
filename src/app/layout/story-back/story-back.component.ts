import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PortfolioReturnLinkDirective } from '../../core/navigation/portfolio-return';
import { IconComponent } from '../../shared/icon/icon.component';

/** Case-study "← Back to portfolio" link in the nav bar's left slot: `<a appStoryBack></a>`. */
@Component({
  selector: 'a[appStoryBack]',
  imports: [IconComponent],
  template: `<svg appIcon="arrowBack" width="18" height="18"></svg
    ><span class="story-back-label">Back to portfolio</span>`,
  styleUrl: './story-back.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [PortfolioReturnLinkDirective],
  host: { class: 'story-back' },
})
export class StoryBackComponent {}
