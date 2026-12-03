import { HistoryEvent } from '../../../../data/build-story-content';
import { EN_BUILD_STORY } from '../../../../data/en/build-story';
import { IT_BUILD_STORY } from '../../../../data/it/build-story';
import { formatDay, layoutGitGraph } from './git-graph-layout';

const EVENTS: HistoryEvent[] = [
  { kind: 'start', label: 'initial commit', date: '2026-11-30', lane: 'main' },
  { kind: 'feat', label: 'feat/layout', date: '2026-11-30', lane: 'main' },
  { kind: 'fix', label: 'fix/badge', date: '2026-12-01', lane: 'develop' },
  { kind: 'release', label: 'PR #11', date: '2026-12-01', lane: 'main' },
  { kind: 'feat', label: 'feat/theme', date: '2026-12-02', lane: 'develop' },
];

describe('layoutGitGraph', () => {
  const layout = layoutGitGraph(EVENTS, EN_BUILD_STORY.graph);

  it('should draw one branch per merged feat/fix branch, labelled without its prefix', () => {
    expect(layout.branches.map((b) => [b.kind, b.label, b.mergeLane])).toEqual([
      ['feat', 'layout', 'main'],
      ['fix', 'badge', 'develop'],
      ['feat', 'theme', 'develop'],
    ]);
  });

  it('should merge each branch back onto its lane, left to right', () => {
    const xs = layout.branches.map((b) => b.mergeX);
    expect(xs).toEqual([...xs].sort((a, b) => a - b));
    layout.branches.forEach((b) => expect(b.d.endsWith(`${b.mergeX},${b.mergeY}`)).toBeTrue());
  });

  it('should mark releases on main, each day once, and both phases', () => {
    expect(layout.releases.map((r) => r.label)).toEqual(['PR #11']);
    expect(layout.days.map((d) => d.label)).toEqual(['Nov 30', 'Dec 1', 'Dec 2']);
    expect(layout.days.map((d) => d.separator)).toEqual([false, true, true]);
    expect(layout.phases.length).toBe(2);
    expect(layout.developRail).not.toBeNull();
  });

  it('should end with the head on the last non-release event', () => {
    expect(layout.head?.x).toBe(layout.branches.at(-1)!.mergeX);
  });

  it('should skip the develop rail when everything went to main', () => {
    const mainOnly = layoutGitGraph(
      EVENTS.filter((e) => e.lane === 'main' && e.kind !== 'release'),
      EN_BUILD_STORY.graph
    );
    expect(mainOnly.developRail).toBeNull();
    expect(mainOnly.phases.length).toBe(1);
  });
});

describe('formatDay', () => {
  it('should format ISO dates without locale APIs', () => {
    expect(formatDay('2026-11-30', EN_BUILD_STORY.graph)).toBe('Nov 30');
    expect(formatDay('2027-01-05', EN_BUILD_STORY.graph)).toBe('Jan 5');
  });

  it('should put the day first in Italian', () => {
    expect(formatDay('2026-11-30', IT_BUILD_STORY.graph)).toBe('30 nov');
  });
});
