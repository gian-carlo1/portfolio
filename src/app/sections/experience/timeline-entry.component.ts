import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { LanguageService } from '../../core/i18n/language.service';
import { TimelineEntry } from '../../data/portfolio-content';
import { TagListComponent } from '../../shared/tag-list/tag-list.component';
import { TimelineChildComponent } from './timeline-child.component';

/** Top-level role or degree: `<article appTimelineEntry [entry]="entry"></article>`. */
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
  private readonly language = inject(LanguageService);

  readonly entry = input.required<TimelineEntry>();

  protected readonly text = computed(() => this.language.portfolio().ui.experience);
  protected readonly hasChildren = computed(() => (this.entry().children?.length ?? 0) > 0);
}
