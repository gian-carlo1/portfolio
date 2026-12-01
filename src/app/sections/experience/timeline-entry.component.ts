import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { TimelineEntry } from '../../data/portfolio-content';
import { TagListComponent } from '../../shared/tag-list/tag-list.component';
import { TimelineChildComponent } from './timeline-child.component';

/** A top-level role or degree on the experience timeline: `<article appTimelineEntry [entry]="entry"></article>`. */
@Component({
  selector: 'article[appTimelineEntry]',
  imports: [TagListComponent, TimelineChildComponent],
  templateUrl: './timeline-entry.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    class: 'timeline-item reveal',
    '[class.has-children]': 'hasChildren()',
  },
})
export class TimelineEntryComponent {
  readonly entry = input.required<TimelineEntry>();

  protected readonly hasChildren = computed(() => (this.entry().children?.length ?? 0) > 0);
}
