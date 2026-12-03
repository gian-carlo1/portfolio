import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PortfolioReturnLinkDirective } from '../../core/navigation/portfolio-return';

/** Case-study "← Back" pill, kept apart from the nav bar so it never sits next to Home: `<a appStoryBack></a>`. */
@Component({
  selector: 'a[appStoryBack]',
  template: `<span aria-hidden="true">←</span> <span class="story-back-label">Back</span>`,
  styleUrl: './story-back.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  hostDirectives: [PortfolioReturnLinkDirective],
  host: { class: 'story-back' },
})
export class StoryBackComponent {}
