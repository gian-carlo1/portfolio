import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TimelineEntry } from '../../data/portfolio-content';
import { TagListComponent } from '../../shared/tag-list/tag-list.component';

/** A nested engagement under a timeline entry: `<article appTimelineChild [entry]="child"></article>`. */
@Component({
  selector: 'article[appTimelineChild]',
  imports: [TagListComponent],
  template: `
    <div class="timeline-child-marker" aria-hidden="true"></div>
    <div class="timeline-header">
      <div>
        <h4>{{ entry().organization }}</h4>
        <p class="timeline-role">{{ entry().role }}</p>
      </div>
      <span class="timeline-period">{{ entry().period }}</span>
    </div>
    <p class="timeline-summary">{{ entry().summary }}</p>
    @if (entry().stack?.length) {
      <div appTagList [tags]="entry().stack ?? []"></div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'timeline-child reveal' },
})
export class TimelineChildComponent {
  readonly entry = input.required<TimelineEntry>();
}
