import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { afterNextRender, ChangeDetectionStrategy, Component, DestroyRef, inject, PLATFORM_ID } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { PortfolioReturnLinkDirective } from '../../core/navigation/portfolio-return';
import { setPageMeta } from '../../core/seo/page-meta';
import { observeReveals } from '../../core/scroll/reveal-on-scroll';
import { ActiveSectionService } from '../../core/services/active-section.service';
import {
  AGENT_SKILL_GROUPS,
  BUILD_STORY_CHAPTERS,
  BUILD_STORY_META,
  BUILD_STORY_PATH,
  SETUP_FACTS,
  WORKFLOW_CARDS,
} from '../../data/build-story-content';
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

  protected readonly history = BUILD_HISTORY;
  protected readonly repoUrl = PORTFOLIO_PROFILE.repoUrl;
  protected readonly chapters = BUILD_STORY_CHAPTERS;
  protected readonly facts = SETUP_FACTS;
  protected readonly workflows = WORKFLOW_CARDS;
  protected readonly skillGroups = AGENT_SKILL_GROUPS;
  protected readonly meta = [
    { value: BUILD_HISTORY.stats.days, label: 'days' },
    { value: BUILD_HISTORY.stats.commits, label: 'commits' },
    { value: BUILD_HISTORY.stats.featBranches + BUILD_HISTORY.stats.fixBranches, label: 'branches' },
    { value: 2, label: 'environments' },
    { value: BUILD_HISTORY.stats.unitTests + BUILD_HISTORY.stats.e2eTests, label: 'tests' },
  ];

  constructor() {
    setPageMeta(inject(Meta), { ...BUILD_STORY_META, path: BUILD_STORY_PATH });
    this.activeSection.set(BUILD_STORY_CHAPTERS[0].id);

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }
      const cleanups = [this.activeSection.observe(this.document), observeReveals(this.document, '.chapter .reveal')];
      this.destroyRef.onDestroy(() => cleanups.forEach((cleanup) => cleanup()));
    });
  }
}
