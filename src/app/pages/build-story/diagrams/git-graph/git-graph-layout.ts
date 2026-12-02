import { HistoryEvent } from '../../../../data/build-story-content';

export type GraphLane = 'main' | 'develop' | 'feat' | 'fix';

export interface GraphBranch {
  readonly kind: 'feat' | 'fix';
  readonly d: string;
  readonly label: string;
  readonly labelX: number;
  readonly mergeX: number;
  readonly mergeY: number;
  readonly mergeLane: 'main' | 'develop';
  readonly commitX: number;
  readonly commitY: number;
}

export interface GitGraphLayout {
  readonly width: number;
  readonly height: number;
  readonly labelY: number;
  readonly lanes: readonly { readonly lane: GraphLane; readonly label: string; readonly y: number }[];
  readonly mainRail: { readonly x1: number; readonly x2: number; readonly y: number };
  readonly developRail: string | null;
  readonly branches: readonly GraphBranch[];
  readonly releases: readonly { readonly d: string; readonly x: number; readonly y: number; readonly label: string }[];
  readonly commits: readonly { readonly x: number; readonly y: number }[];
  readonly days: readonly { readonly x: number; readonly label: string; readonly separator: boolean }[];
  readonly phases: readonly { readonly x: number; readonly y: number; readonly text: string }[];
  readonly head: { readonly x: number; readonly y: number } | null;
}

const WIDTH = 1100;
const LEFT = 92;
const RIGHT = 96;
const LANE_Y: Record<GraphLane, number> = { main: 64, develop: 120, feat: 172, fix: 214 };
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const round = (n: number): number => Math.round(n * 10) / 10;

/** `2026-11-30` → `Nov 30`, without locale APIs so server and browser agree. */
export function formatDay(iso: string): string {
  const [, month, day] = iso.split('-').map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}

/** Lays the history out left to right: one column per event, branches dip to their lane and merge back. */
export function layoutGitGraph(events: readonly HistoryEvent[]): GitGraphLayout {
  const step = (WIDTH - LEFT - RIGHT) / Math.max(1, events.length - 1);
  const x = (i: number): number => round(LEFT + i * step);
  const s = (k: number): number => round(step * k);

  const branches: GraphBranch[] = [];
  const releases: GitGraphLayout['releases'][number][] = [];
  const commits: GitGraphLayout['commits'][number][] = [];
  const days: GitGraphLayout['days'][number][] = [];
  const devStart = events.findIndex((e) => e.lane === 'develop' && e.kind !== 'release');

  let lastDay = '';
  events.forEach((event, i) => {
    const bx = x(i);
    if (event.kind !== 'release' && event.date !== lastDay) {
      days.push({ x: i === 0 ? LEFT - 30 : round(bx - step / 2), label: formatDay(event.date), separator: i > 0 });
      lastDay = event.date;
    }

    const by = LANE_Y[event.lane];
    if (event.kind === 'feat' || event.kind === 'fix') {
      const ly = LANE_Y[event.kind];
      const start = round(bx - step * 0.78);
      branches.push({
        kind: event.kind,
        d:
          `M${start},${by} C${round(start + s(0.18))},${by} ${round(start + s(0.06))},${ly} ${round(start + s(0.28))},${ly} ` +
          `L${round(bx - s(0.3))},${ly} C${round(bx - s(0.08))},${ly} ${bx},${ly - 18} ${bx},${by}`,
        label: event.label.replace(/^(feat|fix)\//, ''),
        labelX: round(bx + 3),
        mergeX: bx,
        mergeY: by,
        mergeLane: event.lane,
        commitX: round(bx - s(0.3)),
        commitY: ly,
      });
    } else if (event.kind === 'release') {
      const dy = LANE_Y.develop;
      releases.push({
        d: `M${round(bx - s(0.6))},${dy} C${round(bx - s(0.1))},${dy} ${bx},${LANE_Y.main + 20} ${bx},${LANE_Y.main}`,
        x: bx,
        y: LANE_Y.main,
        label: event.label,
      });
    } else {
      commits.push({ x: bx, y: by });
    }
  });

  let developRail: string | null = null;
  const phases: GitGraphLayout['phases'][number][] = [];
  if (devStart >= 0) {
    const d0 = round(x(devStart) - step * 0.95);
    const { main: my, develop: dy } = LANE_Y;
    developRail = `M${round(d0 - s(0.6))},${my} C${round(d0 - s(0.2))},${my} ${round(d0 - s(0.4))},${dy} ${d0},${dy} L${x(events.length - 1)},${dy}`;
    const firstRelease = events.findIndex((e, i) => i > devStart && e.kind === 'release');
    const phaseX = firstRelease >= 0 ? round(x(firstRelease + 1) - step * 0.4) : d0;
    phases.push({ x: phaseX, y: dy - 12, text: 'phase 2 · feat/fix → develop → release PRs' });
  }
  if (devStart !== 0) {
    phases.unshift({ x: x(0), y: LANE_Y.main - 18, text: 'phase 1 · PRs straight to main' });
  }

  const lastLane = [...events].reverse().find((e) => e.kind !== 'release')?.lane ?? 'main';
  const lastIndex = events.length - 1 - [...events].reverse().findIndex((e) => e.kind !== 'release');

  return {
    width: WIDTH,
    height: 345,
    labelY: 238,
    lanes: (['main', 'develop', 'feat', 'fix'] as const).map((lane) => ({
      lane,
      label: lane === 'feat' || lane === 'fix' ? `${lane}/*` : lane,
      y: LANE_Y[lane],
    })),
    mainRail: { x1: x(0), x2: WIDTH - RIGHT, y: LANE_Y.main },
    developRail,
    branches,
    releases,
    commits,
    days,
    phases,
    head: events.length ? { x: x(lastIndex), y: LANE_Y[lastLane] } : null,
  };
}
