export interface LoopNode {
  readonly x: number;
  readonly y: number;
  readonly lines: readonly string[];
  readonly anchor: 'start' | 'middle' | 'end';
  readonly labelX: number;
  readonly labelY: number;
  /** The last step is the human sign-off. */
  readonly human: boolean;
  /** Arrow from this node to the next one round the ring. */
  readonly arc: string;
}

export interface AgentLoopLayout {
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
  readonly nodeR: number;
  readonly nodes: readonly LoopNode[];
}

const CX = 270;
const CY = 235;
const R = 150;
const ARC_GAP = 15;

const round = (n: number): number => Math.round(n * 10) / 10;
const point = (deg: number, r = R): [number, number] => {
  const a = (deg * Math.PI) / 180;
  return [round(CX + r * Math.cos(a)), round(CY + r * Math.sin(a))];
};

/** Spaces the steps evenly round a ring, starting at the top, with labels outside it. */
export function layoutAgentLoop(steps: readonly (readonly string[])[]): AgentLoopLayout {
  const slice = 360 / steps.length;
  const nodes = steps.map((lines, i): LoopNode => {
    const deg = -90 + slice * i;
    const [x, y] = point(deg);
    const cos = Math.cos((deg * Math.PI) / 180);
    const anchor = cos > 0.5 ? 'start' : cos < -0.5 ? 'end' : 'middle';
    const [x0, y0] = point(deg + ARC_GAP);
    const [x1, y1] = point(deg + slice - ARC_GAP);
    return {
      x,
      y,
      lines,
      anchor,
      labelX: anchor === 'start' ? x + 36 : anchor === 'end' ? x - 36 : x,
      labelY: i === 0 ? y - 58 : Math.abs(cos) <= 0.5 ? y + 44 : y - 6,
      human: i === steps.length - 1,
      arc: `M${x0},${y0} A${R},${R} 0 0 1 ${x1},${y1}`,
    };
  });
  return { cx: CX, cy: CY, r: R, nodeR: 27, nodes };
}
