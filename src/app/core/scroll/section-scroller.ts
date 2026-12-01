export interface SectionScrollerOptions {
  /** Duration of an animated section change, in ms. */
  readonly durationMs: number;
  /** Accumulated wheel distance (px) needed at a section edge before changing section. */
  readonly threshold: number;
  /** How far the page follows the wheel while pushing past an edge (1 = 1:1). */
  readonly resistance: number;
  /** Smoothing time constant (ms) for wheel scrolling; higher is floatier. */
  readonly smoothing: number;
}

const DEFAULT_OPTIONS: SectionScrollerOptions = {
  durationMs: 1000,
  threshold: 175,
  resistance: 0.6,
  smoothing: 110,
};

/** Tolerance (px) when comparing scroll positions. */
const EDGE = 2;
/** A push that pauses this long (ms) without reaching the threshold springs back. */
const PUSH_RELEASE_MS = 300;
/** After arriving at a tall section's edge, further scrolling that way waits for the wheel to pause this long (ms). */
const IDLE_UNLOCK_MS = 200;
/** Arrow-key scroll step inside tall sections (px). */
const ARROW_STEP = 140;

const SCROLL_KEYS = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End']);

type Easing = (t: number) => number;

const easeInOutCubic: Easing = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Used when re-targeting mid-flight, so the page keeps its momentum instead of stalling. */
const easeOutCubic: Easing = (t) => 1 - Math.pow(1 - t, 3);

interface Push {
  /** Edge the push started from (where a too-short push returns to). */
  readonly origin: number;
  /** Where a successful push lands. */
  readonly target: number;
  /** +1 down, -1 up. */
  readonly direction: number;
  /** Wheel distance accumulated toward the target. */
  amount: number;
}

/**
 * Full-page section scrolling with smooth, deliberate transitions.
 *
 * - Wheel input is smoothed: the page glides toward a desired position each frame.
 * - The page always rests "in frame": aligned to a section, or to the top/bottom of a tall section.
 * - At a section edge the wheel visibly pulls the page toward the next section; past `threshold`
 *   it completes the move, otherwise it springs back.
 * - One continuous wheel gesture moves at most one section: after a section change (or arriving
 *   at a tall section's edge), the rest of that gesture is absorbed until the wheel pauses.
 * - In-page anchor links and keyboard navigation use the same transitions.
 *
 * Browser-only: construct inside `afterNextRender`.
 */
export class SectionScroller {
  private readonly options: SectionScrollerOptions;
  private readonly controller = new AbortController();

  /** Where the page is being drawn, and where it is heading. */
  private current: number;
  private desired: number;
  private lastWritten: number;
  private lastFrameTime = 0;
  private smoothingFrame = 0;

  private animating = false;
  private animationFrame = 0;
  private animationTarget = 0;
  /** +1 down, -1 up, for the section change in flight. */
  private animationDirection = 0;
  /** Wheel input received during a section change, used to steer it. */
  private steer: { direction: number; amount: number } | null = null;
  private steerTimer: ReturnType<typeof setTimeout> | undefined;

  private push: Push | null = null;
  private pushTimer: ReturnType<typeof setTimeout> | undefined;

  /** On reaching a tall section's edge, wheel input in that direction is swallowed until it pauses. */
  private lockedDirection = 0;
  private unlockTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(
    private readonly win: Window,
    private readonly doc: Document,
    private readonly getSections: () => HTMLElement[],
    options: Partial<SectionScrollerOptions> = {}
  ) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
    this.current = this.desired = this.lastWritten = win.scrollY;

    const signal = this.controller.signal;
    win.addEventListener('wheel', (event) => this.onWheel(event), { passive: false, signal });
    win.addEventListener('keydown', (event) => this.onKeyDown(event), { signal });
    win.addEventListener('scroll', () => this.onScroll(), { passive: true, signal });
    win.addEventListener('scrollend', () => this.settle(), { signal });
    doc.addEventListener('click', (event) => this.onClick(event), { signal });
    doc.documentElement.classList.add('section-scroll');
  }

  destroy(): void {
    this.controller.abort();
    this.win.cancelAnimationFrame(this.smoothingFrame);
    this.win.cancelAnimationFrame(this.animationFrame);
    clearTimeout(this.pushTimer);
    clearTimeout(this.unlockTimer);
    clearTimeout(this.steerTimer);
    this.doc.documentElement.classList.remove('section-scroll');
  }

  // --- Geometry -----------------------------------------------------------

  private maxScroll(): number {
    return Math.max(0, this.doc.documentElement.scrollHeight - this.win.innerHeight);
  }

  /** Snap positions: each section's top, plus the page bottom (footer) when it is past the last section. */
  private stops(): number[] {
    const max = this.maxScroll();
    const tops = this.getSections().map((section) =>
      Math.min(Math.round(section.getBoundingClientRect().top + this.win.scrollY), max)
    );
    if (tops.length === 0 || tops[tops.length - 1] < max - EDGE) {
      tops.push(max);
    }
    return tops;
  }

  private indexAt(stops: number[], y: number): number {
    let index = 0;
    for (let i = 0; i < stops.length; i++) {
      if (stops[i] <= y + EDGE) {
        index = i;
      }
    }
    return index;
  }

  /** Last position at which stop `i`'s region still fills the viewport (its bottom edge). */
  private regionEnd(stops: number[], i: number): number {
    const next = i + 1 < stops.length ? stops[i + 1] : this.maxScroll() + this.win.innerHeight;
    return Math.max(stops[i], next - this.win.innerHeight);
  }

  private neighbourTarget(stops: number[], i: number, direction: number): number | null {
    if (direction > 0) {
      return i + 1 < stops.length ? stops[i + 1] : null;
    }
    // Entering a tall section from below lands on its bottom edge, so reading continues upward.
    return i > 0 ? this.regionEnd(stops, i - 1) : null;
  }

  /** The next resting position from `y` in `direction`: a tall section's other edge, or the neighbouring section. */
  private nextFrame(y: number, direction: number): number | null {
    const stops = this.stops();
    const i = this.indexAt(stops, y);
    if (direction > 0 && y < this.regionEnd(stops, i) - EDGE) {
      return this.regionEnd(stops, i);
    }
    if (direction < 0 && y > stops[i] + EDGE) {
      return stops[i];
    }
    return this.neighbourTarget(stops, i, direction);
  }

  /**
   * Scrolling during a section change: input in the same direction belongs to the gesture that
   * started it and is swallowed (one gesture moves one section); scrolling the other way turns back.
   */
  private steerAnimation(delta: number): void {
    const direction = Math.sign(delta);
    if (direction === this.animationDirection) {
      this.steer = null;
      this.lockDirection(direction);
      return;
    }
    if (!this.steer || this.steer.direction !== direction) {
      this.steer = { direction, amount: 0 };
    }
    this.steer.amount += Math.abs(delta);
    clearTimeout(this.steerTimer);
    this.steerTimer = setTimeout(() => (this.steer = null), PUSH_RELEASE_MS);

    if (this.steer.amount < this.options.threshold) {
      return;
    }
    this.steer = null;
    const next = this.nextFrame(this.animationTarget, direction);
    if (next !== null && Math.abs(next - this.animationTarget) > EDGE) {
      this.animateTo(next, undefined, easeOutCubic);
      this.lockDirection(direction);
    }
  }

  // --- Wheel --------------------------------------------------------------

  private onWheel(event: WheelEvent): void {
    if (event.ctrlKey || event.defaultPrevented) {
      return; // pinch-zoom / handled elsewhere
    }
    event.preventDefault();

    const delta = this.normalizeDelta(event);
    if (delta === 0) {
      return;
    }

    if (this.animating) {
      this.steerAnimation(delta);
      return;
    }

    if (this.lockedDirection !== 0) {
      if (Math.sign(delta) === this.lockedDirection) {
        this.armUnlock();
        return;
      }
      this.unlock();
    }

    if (this.push) {
      this.continuePush(delta);
      return;
    }

    const direction = Math.sign(delta);
    const stops = this.stops();
    const i = this.indexAt(stops, this.desired);
    const start = stops[i];
    const end = this.regionEnd(stops, i);
    const edge = direction > 0 ? end : start;
    const atEdge = direction > 0 ? this.desired >= end - EDGE : this.desired <= start + EDGE;

    if (!atEdge) {
      // Free scrolling inside a tall section, stopping exactly at its edge.
      const next = this.desired + delta;
      const reachedEdge = direction > 0 ? next >= end : next <= start;
      this.glideTo(reachedEdge ? edge : next);
      if (reachedEdge) {
        // Absorb the rest of this gesture; pushing on needs a fresh scroll.
        this.lockDirection(direction);
      }
      return;
    }

    const target = this.neighbourTarget(stops, i, direction);
    if (target === null) {
      return; // top or bottom of the page
    }
    this.push = { origin: edge, target, direction, amount: 0 };
    this.continuePush(delta);
  }

  private continuePush(delta: number): void {
    const push = this.push;
    if (!push) {
      return;
    }

    push.amount += delta * push.direction;
    clearTimeout(this.pushTimer);

    if (push.amount <= 0) {
      // Pushed back the other way: rest at the edge again.
      this.push = null;
      this.glideTo(push.origin);
      return;
    }

    if (push.amount >= this.options.threshold) {
      this.push = null;
      this.animateTo(push.target);
      // The rest of this gesture (including trackpad momentum) must not start another change.
      this.lockDirection(push.direction);
      return;
    }

    const travel = Math.min(push.amount * this.options.resistance, Math.abs(push.target - push.origin));
    this.glideTo(push.origin + push.direction * travel);
    this.pushTimer = setTimeout(() => this.releasePush(), PUSH_RELEASE_MS);
  }

  /** The wheel stopped before the threshold: spring back to the current section. */
  private releasePush(): void {
    const push = this.push;
    this.push = null;
    if (push) {
      this.glideTo(push.origin);
    }
  }

  // --- Keyboard & links ---------------------------------------------------

  private onKeyDown(event: KeyboardEvent): void {
    if (
      event.defaultPrevented ||
      event.altKey ||
      event.ctrlKey ||
      event.metaKey ||
      !SCROLL_KEYS.has(event.key) ||
      this.isInteractiveTarget(event.target, event.key)
    ) {
      return;
    }

    event.preventDefault();
    if (this.animating) {
      return;
    }
    this.push = null;
    clearTimeout(this.pushTimer);

    if (event.key === 'Home' || event.key === 'End') {
      this.animateTo(event.key === 'Home' ? 0 : this.maxScroll());
      return;
    }

    const isUp = event.key === 'ArrowUp' || event.key === 'PageUp' || (event.key === ' ' && event.shiftKey);
    const direction = isUp ? -1 : 1;
    const step = event.key.startsWith('Arrow') ? ARROW_STEP : this.win.innerHeight * 0.85;
    const stops = this.stops();
    const i = this.indexAt(stops, this.desired);
    const start = stops[i];
    const end = this.regionEnd(stops, i);
    const atEdge = direction > 0 ? this.desired >= end - EDGE : this.desired <= start + EDGE;

    if (!atEdge) {
      this.glideTo(Math.min(end, Math.max(start, this.desired + direction * step)));
      return;
    }

    const target = this.neighbourTarget(stops, i, direction);
    if (target !== null) {
      this.animateTo(target);
    }
  }

  private onClick(event: MouseEvent): void {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null;
    const id = link?.getAttribute('href')?.slice(1);
    const target = id ? this.doc.getElementById(id) : null;
    if (!link || !target) {
      return;
    }

    event.preventDefault();
    this.push = null;
    clearTimeout(this.pushTimer);
    this.win.history.pushState(null, '', `#${id}`);
    const top = Math.min(Math.round(target.getBoundingClientRect().top + this.win.scrollY), this.maxScroll());
    this.animateTo(top, () => {
      // Move the reading position for keyboard and assistive tech users, as native anchors do.
      if (!target.hasAttribute('tabindex')) {
        target.setAttribute('tabindex', '-1');
      }
      target.focus({ preventScroll: true });
    });
  }

  // --- Scroll sync --------------------------------------------------------

  /** Picks up scrolling we did not cause (scrollbar drag, find-in-page, focus changes). */
  private onScroll(): void {
    if (this.animating || this.smoothingFrame || this.push) {
      return;
    }
    const y = this.win.scrollY;
    if (Math.abs(y - this.lastWritten) > EDGE) {
      this.current = this.desired = this.lastWritten = y;
    }
  }

  /** Whenever scrolling comes to rest out of frame, glide to the nearest section edge. */
  private settle(): void {
    if (this.animating || this.smoothingFrame || this.push) {
      return;
    }
    const y = this.win.scrollY;
    const stops = this.stops();
    const i = this.indexAt(stops, y);
    const end = this.regionEnd(stops, i);
    const next = stops[i + 1];
    if (y <= end + EDGE || next === undefined) {
      return; // in frame
    }
    this.current = this.desired = y;
    this.glideTo(y - end < next - y ? end : next);
  }

  // --- Motion -------------------------------------------------------------

  /** Smoothly approach `y` (exponential easing, frame-rate independent). */
  private glideTo(y: number): void {
    this.desired = Math.min(this.maxScroll(), Math.max(0, y));
    if (!this.smoothingFrame) {
      this.lastFrameTime = this.win.performance.now();
      this.smoothingFrame = this.win.requestAnimationFrame(this.smoothStep);
    }
  }

  private readonly smoothStep = (now: number): void => {
    const dt = Math.min(64, now - this.lastFrameTime);
    this.lastFrameTime = now;
    const k = 1 - Math.exp(-dt / this.options.smoothing);
    this.current += (this.desired - this.current) * k;
    if (Math.abs(this.desired - this.current) < 0.5) {
      this.current = this.desired;
    }
    this.write(this.current);
    this.smoothingFrame = this.current === this.desired ? 0 : this.win.requestAnimationFrame(this.smoothStep);
  };

  /** Timed, eased move used for section changes. */
  private animateTo(target: number, onDone?: () => void, easing: Easing = easeInOutCubic): void {
    this.win.cancelAnimationFrame(this.smoothingFrame);
    this.win.cancelAnimationFrame(this.animationFrame);
    this.smoothingFrame = 0;
    this.animationTarget = target;
    this.unlock();

    const from = this.current;
    const distance = target - from;
    this.animationDirection = Math.sign(distance);
    this.desired = target;
    if (Math.abs(distance) < 1) {
      this.current = target;
      this.write(target);
      onDone?.();
      return;
    }

    this.animating = true;
    const startTime = this.win.performance.now();
    const step = (now: number): void => {
      const progress = Math.min(1, (now - startTime) / this.options.durationMs);
      this.current = from + distance * easing(progress);
      this.write(this.current);
      if (progress < 1) {
        this.animationFrame = this.win.requestAnimationFrame(step);
        return;
      }
      this.animating = false;
      this.steer = null;
      onDone?.();
    };
    this.animationFrame = this.win.requestAnimationFrame(step);
  }

  private write(y: number): void {
    this.win.scrollTo(0, y);
    this.lastWritten = this.win.scrollY;
  }

  // --- Helpers ------------------------------------------------------------

  private lockDirection(direction: number): void {
    this.lockedDirection = direction;
    this.armUnlock();
  }

  private armUnlock(): void {
    clearTimeout(this.unlockTimer);
    this.unlockTimer = setTimeout(() => this.unlock(), IDLE_UNLOCK_MS);
  }

  private unlock(): void {
    this.lockedDirection = 0;
    clearTimeout(this.unlockTimer);
  }

  private normalizeDelta(event: WheelEvent): number {
    if (event.deltaMode === WheelEvent.DOM_DELTA_LINE) {
      return event.deltaY * 16;
    }
    if (event.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
      return event.deltaY * this.win.innerHeight;
    }
    return event.deltaY;
  }

  private isInteractiveTarget(target: EventTarget | null, key: string): boolean {
    if (!(target instanceof HTMLElement)) {
      return false;
    }
    if (target.isContentEditable || target.closest('input, textarea, select, [contenteditable]')) {
      return true;
    }
    // Space activates buttons and links; leave that alone.
    return key === ' ' && target.closest('button, a, [role="button"]') !== null;
  }
}
