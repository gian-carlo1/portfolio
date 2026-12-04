import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../core/i18n/language.service';
import { BUILD_STORY_PATH } from '../../data/build-story-content';
import { BUILD_HISTORY } from '../../data/build-story-history';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { IconComponent } from '../../shared/icon/icon.component';
import { TagListComponent } from '../../shared/tag-list/tag-list.component';

/** Featured "this portfolio" card: teaser and entry point for the case-study page. */
@Component({
  selector: 'article[appBuildStoryCard]',
  imports: [RouterLink, TagListComponent, IconComponent],
  template: `
    <div class="story-text">
      <p class="live"><span class="live-dot" aria-hidden="true"></span>{{ text().live }}</p>
      <h3>{{ text().storyTitle }}</h3>
      <p class="story-desc">{{ text().storyDescription }}</p>
      <div appTagList [tags]="text().storyTags"></div>
      <div class="story-actions">
        <a class="pill-btn pill-btn-accent story-cta" [routerLink]="path()">{{ text().storyCta }}</a>
        <a class="pill-btn story-cta" [href]="repoUrl" target="_blank" rel="noopener">
          <svg appIcon="github" class="btn-icon" width="18" height="18"></svg>
          <span>{{ text().source }}</span>
        </a>
      </div>
    </div>

    <div class="story-visual" aria-hidden="true">
      <ol class="mini-pipe">
        @for (step of steps(); track step.short; let i = $index) {
          <li [class.deploy]="step.deploy">
            <span class="mini-node">{{ '0' + (i + 1) }}</span>
            <span class="mini-label">{{ step.short }}</span>
          </li>
        }
      </ol>
      <ul class="mini-stats">
        @for (stat of stats(); track stat.label) {
          <li>
            <strong>{{ stat.value }}</strong>
            <span>{{ stat.label }}</span>
          </li>
        }
      </ul>
    </div>
  `,
  styleUrl: './build-story-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'surface-card build-story-card reveal' },
})
export class BuildStoryCardComponent {
  private readonly language = inject(LanguageService);

  protected readonly text = computed(() => this.language.portfolio().ui.projects);
  protected readonly path = computed(() => this.language.path(BUILD_STORY_PATH));
  protected readonly repoUrl = PORTFOLIO_PROFILE.repoUrl;
  protected readonly steps = computed(() => this.language.story().pipelineSteps);
  protected readonly stats = computed(() => {
    const { stats } = BUILD_HISTORY;
    const text = this.text();
    return [
      { value: stats.commits, label: text.commitsOver(stats.days) },
      { value: stats.featBranches + stats.fixBranches, label: text.branchesMerged },
      { value: stats.unitTests + stats.e2eTests, label: text.automatedTests },
    ];
  });
}
