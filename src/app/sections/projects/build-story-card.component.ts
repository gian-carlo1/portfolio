import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BUILD_STORY_PATH, PIPELINE_STEPS } from '../../data/build-story-content';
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
      <p class="live"><span class="live-dot" aria-hidden="true"></span>Live · you are here</p>
      <h3>This portfolio</h3>
      <p class="story-desc">
        An Angular 22 site prerendered on Cloudflare's edge, built by AI agents working under strict house rules, four
        automated gates and a human sign-off.
      </p>
      <div appTagList [tags]="tags"></div>
      <div class="story-actions">
        <a class="pill-btn pill-btn-accent story-cta" [routerLink]="path">See how it was built →</a>
        <a class="pill-btn story-cta" [href]="repoUrl" target="_blank" rel="noopener">
          <svg appIcon="github" class="btn-icon" width="18" height="18"></svg>
          <span>Source</span>
        </a>
      </div>
    </div>

    <div class="story-visual" aria-hidden="true">
      <ol class="mini-pipe">
        @for (step of steps; track step.short; let i = $index) {
          <li [class.deploy]="step.deploy">
            <span class="mini-node">{{ '0' + (i + 1) }}</span>
            <span class="mini-label">{{ step.short }}</span>
          </li>
        }
      </ol>
      <ul class="mini-stats">
        @for (stat of stats; track stat.label) {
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
  protected readonly path = BUILD_STORY_PATH;
  protected readonly repoUrl = PORTFOLIO_PROFILE.repoUrl;
  protected readonly steps = PIPELINE_STEPS;
  protected readonly tags = ['Angular 22 SSR', 'Cloudflare Workers', 'Claude Code', 'Playwright'];
  protected readonly stats = [
    { value: BUILD_HISTORY.stats.commits, label: `commits · ${BUILD_HISTORY.stats.days} days` },
    { value: BUILD_HISTORY.stats.featBranches + BUILD_HISTORY.stats.fixBranches, label: 'branches merged' },
    { value: BUILD_HISTORY.stats.unitTests + BUILD_HISTORY.stats.e2eTests, label: 'automated tests' },
  ];
}
