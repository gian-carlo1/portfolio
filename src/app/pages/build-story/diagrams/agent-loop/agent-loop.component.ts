import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { LanguageService } from '../../../../core/i18n/language.service';
import { DIAGRAM_ICON_PATHS } from '../diagram-icons';
import { layoutAgentLoop } from './agent-loop-layout';

/** Ring geometry, which does not depend on the labels. */
const RING = layoutAgentLoop([]);

/** The loop every agent runs, around the rulebook it reads first. */
@Component({
  selector: 'svg[appAgentLoop]',
  template: `
    <svg:title id="agent-loop-title">{{ text().title }}</svg:title>
    <svg:defs>
      <svg:marker id="loop-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <svg:path d="M0,0 L10,5 L0,10 z" class="arrowhead" />
      </svg:marker>
      <svg:marker
        id="loop-arrow-human"
        viewBox="0 0 10 10"
        refX="7"
        refY="5"
        markerWidth="7"
        markerHeight="7"
        orient="auto"
      >
        <svg:path d="M0,0 L10,5 L0,10 z" class="arrowhead human" />
      </svg:marker>
    </svg:defs>
    <svg:circle class="ring" [attr.cx]="cx" [attr.cy]="cy" [attr.r]="r" />
    @for (node of nodes(); track $index) {
      @let toHuman = $index === nodes().length - 2;
      <svg:path
        class="arc"
        [class.to-human]="toHuman"
        [attr.d]="node.arc"
        [attr.marker-end]="toHuman ? 'url(#loop-arrow-human)' : 'url(#loop-arrow)'"
      />
    }
    <svg:circle class="core" [attr.cx]="cx" [attr.cy]="cy" r="74" />
    <svg:text class="core-title" [attr.x]="cx" [attr.y]="cy - 6" text-anchor="middle">{{ text().coreTitle }}</svg:text>
    <svg:text class="core-sub" [attr.x]="cx" [attr.y]="cy + 16" text-anchor="middle">
      {{ text().coreLines[0] }}
    </svg:text>
    <svg:text class="core-sub" [attr.x]="cx" [attr.y]="cy + 34" text-anchor="middle">
      {{ text().coreLines[1] }}
    </svg:text>
    @for (node of nodes(); track $index) {
      <svg:circle class="node" [class.human]="node.human" [attr.cx]="node.x" [attr.cy]="node.y" [attr.r]="nodeR" />
      @if (node.human) {
        <svg:path
          class="person"
          [attr.transform]="'translate(' + (node.x - 9) + ',' + (node.y - 9) + ') scale(0.75)'"
          [attr.d]="personIcon"
        />
      } @else {
        <svg:text class="num" [attr.x]="node.x" [attr.y]="node.y + 6" text-anchor="middle">{{ $index + 1 }}</svg:text>
      }
      @for (line of node.lines; track $index) {
        <svg:text
          class="label"
          [class.strong]="$first"
          [attr.x]="node.labelX"
          [attr.y]="node.labelY + $index * 17"
          [attr.text-anchor]="node.anchor"
        >
          {{ line }}
        </svg:text>
      }
    }
  `,
  styleUrl: './agent-loop.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    viewBox: '0 0 540 480',
    role: 'img',
    'aria-labelledby': 'agent-loop-title',
    class: 'agent-loop',
  },
})
export class AgentLoopComponent {
  private readonly language = inject(LanguageService);
  private readonly layout = computed(() => layoutAgentLoop(this.text().steps));

  protected readonly text = computed(() => this.language.story().agentLoop);
  protected readonly nodes = computed(() => this.layout().nodes);
  protected readonly cx = RING.cx;
  protected readonly cy = RING.cy;
  protected readonly r = RING.r;
  protected readonly nodeR = RING.nodeR;
  protected readonly personIcon = DIAGRAM_ICON_PATHS.person;
}
