import { layoutAgentLoop } from './agent-loop-layout';

describe('layoutAgentLoop', () => {
  const layout = layoutAgentLoop([['a'], ['b'], ['c'], ['d'], ['you']]);

  it('should start at the top of the ring and keep every node on it', () => {
    expect(layout.nodes[0].x).toBe(layout.cx);
    expect(layout.nodes[0].y).toBe(layout.cy - layout.r);
    layout.nodes.forEach((node) => expect(Math.hypot(node.x - layout.cx, node.y - layout.cy)).toBeCloseTo(layout.r, 0));
  });

  it('should mark only the last step as the human', () => {
    expect(layout.nodes.map((node) => node.human)).toEqual([false, false, false, false, true]);
  });

  it('should anchor labels away from the ring', () => {
    expect(layout.nodes.map((node) => node.anchor)).toEqual(['middle', 'start', 'start', 'end', 'end']);
  });
});
