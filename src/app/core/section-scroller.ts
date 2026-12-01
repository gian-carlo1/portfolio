export interface SectionScrollerOptions {
  /** Duration of an animated section change, in ms. */
  readonly durationMs: number;
  /** Duration of the spring back to the current section after a too-short push, in ms. */
  readonly settleMs: number;
  /** Accumulated wheel distance (px) needed at a section edge before changing section. */
  readonly threshold: number;
  /** How far the page follows the wheel while pushing past an edge (1 = 1:1). */
  readonly resistance: number;
}

const DEFAULT_OPTIONS: SectionScrollerOptions = {
  durationMs: 1000,
  settleMs: 550,
  threshold: 260,
  resistance: 0.6,
};

/** Tolerance (px) when comparing scroll positions. */
const EDGE = 2;
/** A push that pauses this long (ms) without reaching the threshold springs back. */
const PUSH_RELEASE_MS = 320;
/** After an animated move, wheel input is ignored until it pauses this long (absorbs trackpad inertia). */
const IDLE_UNLOCK_MS = 220;

const SCROLL_KEYS = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End']);

const easeInOutCubic = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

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
 * Full-page section scrolling with deliberate, eased transitions.
 *
 * - The page always rests "in frame": aligned to a section, or to the top/bottom of a tall section.
 * - At a section edge the wheel visibly pulls the page toward the next section; past `threshold`
 *   it completes the move, otherwise it springs back to the current section.
 * - Sections taller than the viewport scroll natively between their edges.
 * - In-page anchor links and keyboard navigation use the same animated transition.
 *
 * Browser-only: construct inside `afterNextRender`.
 */
export class SectionScroller {
  private readonly options: SectionScrollerOptions;
  private readonly controller = new AbortController();

  private push: Push | null = null;
  private pushTimer: ReturnType<typeof setTimeout> | undefined;
  private idleTimer: ReturnType<typeof setTimeout> | undefined;
  private awaitingIdle = false;
  private animating = false;
  private frame = 0;

  constructor(
    private readonly win: Window,
    private readonly doc: Document,
    private readonly getSections: () => HTMLElement[],
    options: Partial<SectionScrollerOptions> = {}
  ) {
    this.options = { ...DEFAULT_OPTIONS, ...options };
    const signal = this.controller.signal;
    win.addEventListener('wheel', (event) => this.onWheel(event), { passive: false, signal });
    win.addEventListener('keydown', (event) => this.onKeyDown(event), { signal });
    win.addEventListener('scrollend', () => this.settle(), { signal });
    doc.addEventListener('click', (event) => this.onClick(event), { signal });
    doc.documentElement.classList.add('section-scroll');
  }

  destroy(): void {
    this.controller.abort();
    this.win.cancelAnimationFrame(this.frame);
    clearTimeout(this.pushTimer);
    clearTimeout(this.idleTimer);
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

  // --- Input --------------------------------------------------------------

  private onWheel(event: WheelEvent): void {
    if (event.ctrlKey || event.defaultPrevented) {
      return; // pinch-zoom / handled elsewhere
    }

    if (this.animating) {
      event.preventDefault();
      return;
    }
    if (this.awaitingIdle) {
      event.preventDefault();
      this.armIdleUnlock();
      return;
    }

    const delta = this.normalizeDelta(event);
    if (delta === 0) {
      return;
    }

    if (this.push) {
      event.preventDefault();
      this.continuePush(delta);
      return;
    }

    const direction = Math.sign(delta);
    const y = this.win.scrollY;
    const stops = this.stops();
    const i = this.indexAt(stops, y);
    const start = stops[i];
    const end = this.regionEnd(stops, i);

    // Inside a tall section: scroll natively, but stop exactly at its edge.
    if (direction > 0 && y < end - EDGE) {
      if (y + delta > end) {
        event.preventDefault();
        this.win.scrollTo(0, end);
      }
      return;
    }
    if (direction < 0 && y > start + EDGE) {
      if (y + delta < start) {
        event.preventDefault();
        this.win.scrollTo(0, start);
      }
      return;
    }

    // At a section edge: start pulling toward the neighbouring section.
    event.preventDefault();
    const target = this.neighbourTarget(stops, i, direction);
    if (target === null) {
      return; // top or bottom of the page
    }
    this.push = { origin: direction > 0 ? end : start, target, direction, amount: 0 };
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
      // Pushed back the other way: we're at the edge again.
      this.push = null;
      this.win.scrollTo(0, push.origin);
      return;
    }

    if (push.amount >= this.options.threshold) {
      this.push = null;
      this.animateTo(push.target, this.options.durationMs);
      return;
    }

    const travel = Math.min(push.amount * this.options.resistance, Math.abs(push.target - push.origin));
    this.win.scrollTo(0, push.origin + push.direction * travel);
    this.pushTimer = setTimeout(() => this.releasePush(), PUSH_RELEASE_MS);
  }

  /** The wheel stopped before the threshold: spring back to the current section. */
  private releasePush(): void {
    const push = this.push;
    this.push = null;
    if (push) {
      this.animateTo(push.origin, this.options.settleMs);
    }
  }

  /** Whenever scrolling comes to rest out of frame (scrollbar drag, inertia, resize), glide to the nearest edge. */
  private settle(): void {
    if (this.animating || this.push) {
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
    this.animateTo(y - end < next - y ? end : next, this.options.settleMs);
  }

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

    if (this.animating || this.push) {
      event.preventDefault();
      return;
    }

    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      this.animateTo(event.key === 'Home' ? 0 : this.maxScroll(), this.options.durationMs);
      return;
    }

    const direction = event.key === 'ArrowUp' || event.key === 'PageUp' || (event.key === ' ' && event.shiftKey) ? -1 : 1;
    const y = this.win.scrollY;
    const stops = this.stops();
    const i = this.indexAt(stops, y);

    // Let the browser scroll within tall sections until an edge is reached.
    if ((direction > 0 && y < this.regionEnd(stops, i) - EDGE) || (direction < 0 && y > stops[i] + EDGE)) {
      return;
    }

    event.preventDefault();
    const target = this.neighbourTarget(stops, i, direction);
    if (target !== null) {
      this.animateTo(target, this.options.durationMs);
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
    this.animateTo(top, this.options.durationMs, () => {
      // Move the reading position for keyboard and assistive tech users, as native anchors do.
      if (!target.hasAttribute('tabindex')) {
        target.setAttribute('tabindex', '-1');
      }
      target.focus({ preventScroll: true });
    });
  }

  // --- Motion -------------------------------------------------------------

  private neighbourTarget(stops: number[], i: number, direction: number): number | null {
    if (direction > 0) {
      return i + 1 < stops.length ? stops[i + 1] : null;
    }
    // Entering a tall section from below lands on its bottom edge, so reading continues upward.
    return i > 0 ? this.regionEnd(stops, i - 1) : null;
  }

  private animateTo(target: number, durationMs: number, onDone?: () => void): void {
    this.win.cancelAnimationFrame(this.frame);
    const from = this.win.scrollY;
    const distance = target - from;
    if (Math.abs(distance) < 1) {
      onDone?.();
      return;
    }

    this.animating = true;
    const startTime = this.win.performance.now();
    const step = (now: number): void => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      this.win.scrollTo(0, from + distance * easeInOutCubic(progress));
      if (progress < 1) {
        this.frame = this.win.requestAnimationFrame(step);
        return;
      }
      this.animating = false;
      this.awaitingIdle = true;
      this.armIdleUnlock();
      onDone?.();
    };
    this.frame = this.win.requestAnimationFrame(step);
  }

  // --- Helpers ------------------------------------------------------------

  private armIdleUnlock(): void {
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => (this.awaitingIdle = false), IDLE_UNLOCK_MS);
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
