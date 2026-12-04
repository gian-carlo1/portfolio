import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LanguageService } from '../../core/i18n/language.service';
import { SectionHeadingComponent } from '../../shared/section-heading/section-heading.component';
import { TimelineEntryComponent } from './timeline-entry.component';

/** "02. Experience & education": one timeline, work then education. */
@Component({
  selector: 'section[appExperienceSection]',
  imports: [SectionHeadingComponent, TimelineEntryComponent],
  template: `
    <div class="portfolio-container">
      <div appSectionHeading [index]="2">
        <h2 id="experience-heading">{{ text().heading }}</h2>
      </div>

      <div class="timeline">
        @for (entry of work(); track entry.id) {
          <article appTimelineEntry [entry]="entry" style="--i: 1"></article>
        }

        <h3 class="timeline-group-title reveal">{{ text().education }}</h3>
        @for (entry of education(); track entry.id) {
          <article appTimelineEntry [entry]="entry" style="--i: 1"></article>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    id: 'experience',
    class: 'section-block',
    'aria-labelledby': 'experience-heading',
  },
})
export class ExperienceSectionComponent {
  private readonly content = inject(LanguageService).portfolio;

  protected readonly text = computed(() => this.content().ui.experience);
  protected readonly work = computed(() => this.content().timeline.filter((entry) => entry.kind === 'work'));
  protected readonly education = computed(() => this.content().timeline.filter((entry) => entry.kind === 'education'));
}
