import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BuildHistory } from '../../../../data/build-story-content';
import { layoutGitGraph } from './git-graph-layout';

/** The site's real git history as an SVG branch graph; scrolls sideways on narrow screens. */
@Component({
  selector: 'figure[appGitGraph]',
  template: `
    <figcaption class="graph-head">
      <span class="graph-title">{{ branchCount() }} branches in {{ history().stats.days }} days</span>
      <span class="legend" aria-hidden="true">
        <span class="lane-feat">feat</span>
        <span class="lane-fix">fix</span>
        <span class="lane-develop">develop</span>
        <span class="lane-main">main</span>
      </span>
    </figcaption>

    <div class="graph-scroll" tabindex="0" role="region" aria-label="Git history graph, scrollable">
      <svg [attr.viewBox]="'0 0 ' + layout().width + ' ' + layout().height" role="img" aria-labelledby="git-graph-desc">
        <desc id="git-graph-desc">{{ description() }}</desc>

        @for (day of layout().days; track day.label) {
          @if (day.separator) {
            <line class="day" [attr.x1]="day.x" y1="22" [attr.x2]="day.x" y2="226" />
          }
          <text class="day-label" [attr.x]="day.x + 8" y="30">{{ day.label }}</text>
        }

        @for (lane of layout().lanes; track lane.lane) {
          <text class="lane-label" [class]="'lane-' + lane.lane" x="70" [attr.y]="lane.y + 4" text-anchor="end">
            {{ lane.label }}
          </text>
        }

        <line
          class="rail lane-main"
          [attr.x1]="layout().mainRail.x1"
          [attr.y1]="layout().mainRail.y"
          [attr.x2]="layout().mainRail.x2"
          [attr.y2]="layout().mainRail.y"
        />
        @if (layout().developRail; as rail) {
          <path class="rail lane-develop" [attr.d]="rail" />
        }

        @for (branch of layout().branches; track $index) {
          <path class="branch" [class]="'lane-' + branch.kind" [attr.d]="branch.d" />
          <text class="branch-label" [class]="'lane-' + branch.kind" [attr.transform]="labelTransform(branch.labelX)">
            {{ branch.label }}
          </text>
        }

        @for (release of layout().releases; track release.label) {
          <path class="release" [attr.d]="release.d" />
          <text class="release-label" [attr.x]="release.x + 10" [attr.y]="release.y - 12">{{ release.label }}</text>
        }

        @for (phase of layout().phases; track phase.text) {
          <text class="phase" [attr.x]="phase.x" [attr.y]="phase.y">{{ phase.text }}</text>
        }

        @if (layout().head; as head) {
          <circle class="head" [attr.cx]="head.x" [attr.cy]="head.y" r="9" />
        }
        @for (commit of layout().commits; track $index) {
          <circle class="dot lane-main" [attr.cx]="commit.x" [attr.cy]="commit.y" r="4" />
        }
        @for (branch of layout().branches; track $index) {
          <circle
            class="dot"
            [class]="'lane-' + branch.kind"
            [attr.cx]="branch.commitX"
            [attr.cy]="branch.commitY"
            r="3.5"
          />
          <circle
            class="merge"
            [class]="'lane-' + branch.mergeLane"
            [attr.cx]="branch.mergeX"
            [attr.cy]="branch.mergeY"
            r="5.5"
          />
        }
        @for (release of layout().releases; track release.label) {
          <circle class="merge release-dot" [attr.cx]="release.x" [attr.cy]="release.y" r="7" />
        }
      </svg>
    </div>
  `,
  styleUrl: './git-graph.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'surface-card git-graph' },
})
export class GitGraphComponent {
  readonly history = input.required<BuildHistory>();

  protected readonly layout = computed(() => layoutGitGraph(this.history().events));
  protected readonly branchCount = computed(() => this.history().stats.featBranches + this.history().stats.fixBranches);
  protected readonly description = computed(() => {
    const { stats } = this.history();
    return (
      `${stats.featBranches} feature and ${stats.fixBranches} fix branches merged over ${stats.days} days. ` +
      `Early work merged straight into main; later work merged into develop and reached main through ${stats.releases} release pull requests.`
    );
  });

  protected labelTransform(x: number): string {
    return `translate(${x},${this.layout().labelY}) rotate(40)`;
  }
}
