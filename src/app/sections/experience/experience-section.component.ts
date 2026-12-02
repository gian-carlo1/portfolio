import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TIMELINE_ENTRIES } from '../../data/portfolio-content';
import { SectionHeadingComponent } from '../../shared/section-heading/section-heading.component';
import { TimelineEntryComponent } from './timeline-entry.component';

/** "02. Experience & education": work timeline, then education. */
@Component({
  selector: 'section[appExperienceSection]',
  imports: [SectionHeadingComponent, TimelineEntryComponent],
  template: `
    <div class="portfolio-container">
      <div appSectionHeading [index]="2">
        <h2 id="experience-heading">Experience &amp; education</h2>
      </div>

      <div class="timeline">
        @for (entry of work; track entry.id) {
          <article appTimelineEntry [entry]="entry" style="--i: 1"></article>
        }
      </div>

      <h3 class="timeline-group-title reveal">Education</h3>
      <div class="timeline timeline-education">
        @for (entry of education; track entry.id) {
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
  protected readonly work = TIMELINE_ENTRIES.filter((entry) => entry.kind === 'work');
  protected readonly education = TIMELINE_ENTRIES.filter((entry) => entry.kind === 'education');
}
