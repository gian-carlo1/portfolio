import { Component, computed, inject, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/services/theme.service';
import {
  AI_TOOL_POINTS,
  HUMAN_EXPERTISE_POINTS,
  PIPELINE_STAGES,
  PORTFOLIO_PROFILE,
  STACK_CARDS,
  STUDIO_TABS,
  StudioTabId,
} from './data/portfolio-content';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  readonly themeService = inject(ThemeService);

  readonly profile = PORTFOLIO_PROFILE;
  readonly tabs = STUDIO_TABS;
  readonly humanPoints = HUMAN_EXPERTISE_POINTS;
  readonly aiPoints = AI_TOOL_POINTS;
  readonly pipelineStages = PIPELINE_STAGES;
  readonly stackCards = STACK_CARDS;

  readonly activeTab = signal<StudioTabId>('philosophy');
  readonly activeStageIndex = signal(0);
  readonly activeStage = computed(() => this.pipelineStages[this.activeStageIndex()]);
  readonly isDarkTheme = computed(() => this.themeService.theme() === 'dark');

  selectTab(tabId: StudioTabId): void {
    this.activeTab.set(tabId);
  }

  selectStage(index: number): void {
    this.activeStageIndex.set(index);
  }

  toggleTheme(): void {
    this.themeService.toggleTheme();
  }
}
