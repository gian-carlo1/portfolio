import { ChangeDetectionStrategy, Component } from '@angular/core';
import { AGENT_LOOP_STEPS } from '../../data/build-story-content';

const CX = 270;
const CY = 235;
const R = 150;
const NODE_R = 27;
const ARC_GAP = 15;

const round = (n: number): number => Math.round(n * 10) / 10;
const point = (deg: number, r = R): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [round(CX + r * Math.cos(a)), round(CY + r * Math.sin(a))];
};

/** Five steps spaced round the ring, starting at the top; the last one is the human. */
const NODES = AGENT_LOOP_STEPS.map((lines, i) => {
  const deg = -90 + (360 / AGENT_LOOP_STEPS.length) * i;
  const [x, y] = point(deg);
  const cos = Math.cos((deg * Math.PI) / 180);
  const anchor = cos > 0.5 ? 'start' : cos < -0.5 ? 'end' : 'middle';
  const labelX = anchor === 'start' ? x + 36 : anchor === 'end' ? x - 36 : x;
  const labelY = i === 0 ? y - 58 : Math.abs(cos) <= 0.5 ? y + 44 : y - 6;
  const [x0, y0] = point(deg + ARC_GAP);
  const [x1, y1] = point(deg + 360 / AGENT_LOOP_STEPS.length - ARC_GAP);
  return {
    x,
    y,
    lines,
    anchor,
    labelX,
    labelY,
    human: i === AGENT_LOOP_STEPS.length - 1,
    arc: `M${x0},${y0} A${R},${R} 0 0 1 ${x1},${y1}`,
  };
});

/** The loop every agent runs, around the rulebook it reads first. */
@Component({
  selector: 'svg[appAgentLoop]',
  template: `
    <svg:title id="agent-loop-title">
      The agent loop: an issue or prompt, read the rules and skills, write code and tests on a feature branch, run the
      four gates, then a human confirms the merge.
    </svg:title>
    <svg:defs>
      <svg:marker id="loop-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto">
        <svg:path d="M0,0 L10,5 L0,10 z" class="arrowhead" />
      </svg:marker>
    </svg:defs>
    <svg:circle class="ring" [attr.cx]="cx" [attr.cy]="cy" [attr.r]="r" />
    @for (node of nodes; track $index) {
      <svg:path
        class="arc"
        [class.to-human]="$index === nodes.length - 2"
        [attr.d]="node.arc"
        marker-end="url(#loop-arrow)"
      />
    }
    <svg:circle class="core" [attr.cx]="cx" [attr.cy]="cy" r="74" />
    <svg:text class="core-title" [attr.x]="cx" [attr.y]="cy - 6" text-anchor="middle">AGENTS.md</svg:text>
    <svg:text class="core-sub" [attr.x]="cx" [attr.y]="cy + 16" text-anchor="middle">7 hard rules</svg:text>
    <svg:text class="core-sub" [attr.x]="cx" [attr.y]="cy + 34" text-anchor="middle">every agent reads first</svg:text>
    @for (node of nodes; track $index) {
      <svg:circle class="node" [class.human]="node.human" [attr.cx]="node.x" [attr.cy]="node.y" [attr.r]="nodeR" />
      @if (node.human) {
        <svg:path
          class="person"
          [attr.transform]="'translate(' + (node.x - 9) + ',' + (node.y - 9) + ') scale(0.75)'"
          d="M8 8a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21a8 8 0 0 1 16 0"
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
  protected readonly nodes = NODES;
  protected readonly cx = CX;
  protected readonly cy = CY;
  protected readonly r = R;
  protected readonly nodeR = NODE_R;
}
