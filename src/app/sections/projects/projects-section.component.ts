import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LanguageService } from '../../core/i18n/language.service';
import { SectionHeadingComponent } from '../../shared/section-heading/section-heading.component';
import { BuildStoryCardComponent } from './build-story-card.component';
import { ProjectCardComponent } from './project-card.component';

/** "03. Latest projects": this site's case-study teaser, then featured client projects. */
@Component({
  selector: 'section[appProjectsSection]',
  imports: [SectionHeadingComponent, BuildStoryCardComponent, ProjectCardComponent],
  template: `
    <div class="portfolio-container">
      <div appSectionHeading [index]="3">
        <h2 id="projects-heading">{{ content().ui.projects.heading }}</h2>
      </div>

      <p class="projects-intro reveal" style="--i: 1">{{ content().profile.projectsIntro }}</p>

      <div class="projects-grid">
        <article appBuildStoryCard style="--i: 2"></article>
        @for (project of content().projects; track project.id) {
          <article appProjectCard [project]="project" [style.--i]="$index + 3"></article>
        }
      </div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    id: 'work',
    class: 'section-block',
    'aria-labelledby': 'projects-heading',
  },
})
export class ProjectsSectionComponent {
  protected readonly content = inject(LanguageService).portfolio;
}
