import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  PLATFORM_ID,
} from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../core/i18n/language.service';
import { PortfolioReturnLinkDirective } from '../../core/navigation/portfolio-return';
import { setPageMeta } from '../../core/seo/page-meta';
import { observeReveals } from '../../core/scroll/reveal-on-scroll';
import { ActiveSectionService } from '../../core/services/active-section.service';
import { BUILD_STORY_PATH } from '../../data/build-story-content';
import { BUILD_HISTORY } from '../../data/build-story-history';
import { PORTFOLIO_PROFILE } from '../../data/portfolio-content';
import { IconComponent } from '../../shared/icon/icon.component';
import { AgentLoopComponent } from './diagrams/agent-loop/agent-loop.component';
import { GitGraphComponent } from './diagrams/git-graph/git-graph.component';
import { PipelineDiagramComponent } from './diagrams/pipeline/pipeline-diagram.component';
import { StackDiagramComponent } from './diagrams/stack/stack-diagram.component';

/** `/how-its-built`: case study of how this site was set up, developed, shipped and agent-built. */
@Component({
  selector: 'main[appBuildStoryPage]',
  imports: [
    RouterLink,
    PortfolioReturnLinkDirective,
    StackDiagramComponent,
    GitGraphComponent,
    PipelineDiagramComponent,
    AgentLoopComponent,
    IconComponent,
  ],
  templateUrl: './build-story-page.component.html',
  styleUrl: './build-story-page.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { id: 'main-content', class: 'build-story' },
})
export class BuildStoryPageComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly activeSection = inject(ActiveSectionService);
  private readonly language = inject(LanguageService);

  protected readonly history = BUILD_HISTORY;
  protected readonly repoUrl = PORTFOLIO_PROFILE.repoUrl;
  protected readonly story = this.language.story;
  protected readonly projectsPath = computed(() => this.language.path('/'));
  protected readonly meta = computed(() => {
    const { stats } = BUILD_HISTORY;
    const labels = this.story().page.numbers;
    return [
      { value: stats.days, label: labels.days },
      { value: stats.commits, label: labels.commits },
      { value: stats.featBranches + stats.fixBranches, label: labels.branches },
      { value: 2, label: labels.environments },
      { value: stats.unitTests + stats.e2eTests, label: labels.tests },
    ];
  });

  constructor() {
    const { meta, chapters } = this.story();
    setPageMeta(inject(Meta), this.document, { ...meta, path: BUILD_STORY_PATH, lang: this.language.lang() });
    this.activeSection.set(chapters[0].id);

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }
      const cleanups = [this.activeSection.observe(this.document), observeReveals(this.document, '.chapter .reveal')];
      this.destroyRef.onDestroy(() => cleanups.forEach((cleanup) => cleanup()));
    });
  }
}
