import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FeaturedProject } from '../../data/portfolio-content';
import { TagListComponent } from '../../shared/tag-list/tag-list.component';

/** Featured project card: `<article appProjectCard [project]="project"></article>`. */
@Component({
  selector: 'article[appProjectCard]',
  imports: [TagListComponent],
  template: `
    <div class="project-banner">
      <span class="project-accent-label">{{ project().accentLabel }}</span>
      <span class="project-period">{{ project().period }}</span>
    </div>

    <div class="project-body">
      <div appTagList [tags]="project().tags"></div>

      <h3>{{ project().title }}</h3>
      <p class="project-client">{{ project().client }}</p>
      <p class="project-desc">{{ project().description }}</p>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'surface-card project-card reveal' },
})
export class ProjectCardComponent {
  readonly project = input.required<FeaturedProject>();
}
