export interface SectionScrollerOptions {
  /** Duration of an animated section change, in ms. */
  readonly durationMs: number;
  /** Wheel distance (px) needed at a section edge to change section. */
  readonly threshold: number;
  /** Page travel per wheel px while pushing past an edge. */
  readonly resistance: number;
  /** Smoothing time constant (ms) for wheel scrolling; higher is floatier. */
  readonly smoothing: number;
  /** Finger travel (px) past a section edge needed to change section. */
  readonly touchThreshold: number;
  /** Page travel per finger px while pulling past an edge. */
  readonly touchResistance: number;
}

const DEFAULT_OPTIONS: SectionScrollerOptions = {
  durationMs: 1000,
  threshold: 175,
  resistance: 0.6,
  smoothing: 110,
  touchThreshold: 110,
  touchResistance: 0.5,
};

/** Tolerance (px) when comparing scroll positions. */
const EDGE = 2;
/** Pause (ms) after which an unfinished push springs back. */
const PUSH_RELEASE_MS = 300;
/** Wheel pause (ms) required to scroll on past a tall section's edge. */
const IDLE_UNLOCK_MS = 200;
/** Arrow-key scroll step inside tall sections (px). */
const ARROW_STEP = 140;
/** Finger travel (px) before a touch moves the page, so taps stay taps. */
const TOUCH_SLOP = 6;
/** Release speed (px/ms) that changes section with a shorter pull. */
const FLICK_VELOCITY = 0.45;
/** Shortest pull (px) a flick can change section with. */
const FLICK_MIN_PULL = 30;
/** Window (ms) of finger samples used for the release speed. */
const VELOCITY_WINDOW_MS = 100;
/** Momentum decay time constant (ms) after a flick, close to native scrolling. */
const FLING_DECAY_MS = 325;

/** Window event asking for an animated return to the top; the scroller marks it handled with `preventDefault()`. */
export const SCROLL_TO_TOP_EVENT = 'app:scroll-to-top';

const SCROLL_KEYS = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End']);

type Easing = (t: number) => number;

const easeInOutCubic: Easing = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Used when re-targeting mid-flight, to keep momentum. */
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

interface TouchGesture {
  readonly startY: number;
  lastY: number;
  /** Past the slop, so finger movement now drives the page. */
  dragging: boolean;
  /** A section change ran during this touch; ignore the rest of it. */
  spent: boolean;
  /** Direction that reached a tall section's edge; ignored for the rest of the touch. */
  lockedDirection: number;
  samples: { y: number; t: number }[];
}

/**
 * Full-page section scrolling for wheel and touch: free inside tall sections, push-to-advance at edges, one section per gesture.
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

  /** Direction swallowed until the wheel pauses, after reaching a tall section's edge. */
  private lockedDirection = 0;
  private unlockTimer: ReturnType<typeof setTimeout> | undefined;

  private touch: TouchGesture | null = null;
  private flingFrame = 0;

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
    win.addEventListener('touchstart', (event) => this.onTouchStart(event), { passive: true, signal });
    win.addEventListener('touchmove', (event) => this.onTouchMove(event), { passive: false, signal });
    win.addEventListener('touchend', (event) => this.onTouchEnd(event), { signal });
    win.addEventListener('touchcancel', (event) => this.onTouchEnd(event), { signal });
    win.addEventListener('keydown', (event) => this.onKeyDown(event), { signal });
    win.addEventListener('scroll', () => this.onScroll(), { passive: true, signal });
    win.addEventListener('scrollend', () => this.settle(), { signal });
    doc.addEventListener('click', (event) => this.onClick(event), { signal });
    win.addEventListener(SCROLL_TO_TOP_EVENT, (event) => this.onScrollToTop(event), { signal });
    doc.documentElement.classList.add('section-scroll');
  }

  destroy(): void {
    this.controller.abort();
    this.win.cancelAnimationFrame(this.smoothingFrame);
    this.win.cancelAnimationFrame(this.animationFrame);
    this.stopFling();
    clearTimeout(this.pushTimer);
    clearTimeout(this.unlockTimer);
    clearTimeout(this.steerTimer);
    this.doc.documentElement.classList.remove('section-scroll');
  }

  // --- Geometry -----------------------------------------------------------

  private maxScroll(): number {
    return Math.max(0, this.doc.documentElement.scrollHeight - this.win.innerHeight);
  }

  /** Snap positions: section tops. The last region runs to the page bottom, so it includes the footer. */
  private stops(): number[] {
    const max = this.maxScroll();
    const tops = this.getSections().map((section) =>
      Math.min(Math.round(section.getBoundingClientRect().top + this.win.scrollY), max)
    );
    return tops.length > 0 ? tops : [0];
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

  /** Next resting position: a tall section's other edge, or the neighbouring section. */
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

  /** During a section change, same-direction input is swallowed; the opposite direction turns back. */
  private steerAnimation(delta: number, threshold = this.options.threshold): void {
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

    if (this.steer.amount < threshold) {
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
      // Absorb the rest of the gesture, including trackpad momentum.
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

  // --- Touch --------------------------------------------------------------

  private onTouchStart(event: TouchEvent): void {
    if (event.touches.length !== 1 || this.isZoomed()) {
      // Pinch-zoom, or panning a zoomed-in page: leave it to the browser.
      this.releaseTouch(0);
      return;
    }
    this.stopFling();
    if (!this.animating) {
      this.catchGlide();
    }
    const y = event.touches[0].clientY;
    this.touch = {
      startY: y,
      lastY: y,
      dragging: false,
      spent: false,
      lockedDirection: 0,
      samples: [{ y, t: event.timeStamp }],
    };
  }

  private onTouchMove(event: TouchEvent): void {
    const touch = this.touch;
    if (!touch || event.touches.length !== 1) {
      return;
    }
    const y = event.touches[0].clientY;
    if (!touch.dragging && y > touch.startY && this.isAtPageTop()) {
      // Pulling down at the very top: hand the gesture to the browser, e.g. for pull-to-refresh.
      this.touch = null;
      return;
    }
    if (event.cancelable) {
      event.preventDefault();
    }

    if (!touch.dragging) {
      if (Math.abs(y - touch.startY) < TOUCH_SLOP) {
        return;
      }
      touch.dragging = true;
    }
    const delta = touch.lastY - y;
    touch.lastY = y;
    touch.samples.push({ y, t: event.timeStamp });
    while (touch.samples.length > 2 && event.timeStamp - touch.samples[0].t > VELOCITY_WINDOW_MS) {
      touch.samples.shift();
    }
    if (delta === 0) {
      return;
    }

    if (this.animating) {
      touch.spent = true;
      this.steerAnimation(delta, this.options.touchThreshold);
      return;
    }
    if (!touch.spent) {
      this.drag(touch, delta);
    }
  }

  private onTouchEnd(event: TouchEvent): void {
    if (event.touches.length === 0 && this.touch) {
      this.releaseTouch(this.releaseVelocity(this.touch, event.timeStamp));
    }
  }

  /** Finger drag: free inside a tall section, then a pull with resistance past its edge. */
  private drag(touch: TouchGesture, delta: number): void {
    const push = this.push;
    if (push) {
      push.amount += delta * push.direction;
      if (push.amount <= 0) {
        this.push = null;
        this.jump(push.origin);
        return;
      }
      const travel = Math.min(push.amount * this.options.touchResistance, Math.abs(push.target - push.origin));
      this.jump(push.origin + push.direction * travel);
      return;
    }

    const direction = Math.sign(delta);
    if (direction === touch.lockedDirection) {
      return;
    }
    touch.lockedDirection = 0;

    const stops = this.stops();
    const i = this.indexAt(stops, this.current);
    const start = stops[i];
    const end = this.regionEnd(stops, i);
    const edge = direction > 0 ? end : start;
    const atEdge = direction > 0 ? this.current >= end - EDGE : this.current <= start + EDGE;

    if (!atEdge) {
      const next = this.current + delta;
      const reachedEdge = direction > 0 ? next >= end : next <= start;
      this.jump(reachedEdge ? edge : next);
      if (reachedEdge) {
        // Stop at the edge; pulling on to the next section needs a fresh touch.
        touch.lockedDirection = direction;
      }
      return;
    }

    const target = this.neighbourTarget(stops, i, direction);
    if (target !== null) {
      this.push = { origin: edge, target, direction, amount: 0 };
      this.drag(touch, delta);
    }
  }

  /** Finger lifted: finish a pull (change section or spring back), or coast with momentum. */
  private releaseTouch(velocity: number): void {
    const touch = this.touch;
    this.touch = null;
    if (!touch || this.animating) {
      return;
    }

    const push = this.push;
    if (push) {
      this.push = null;
      const flick = velocity * push.direction >= FLICK_VELOCITY && push.amount >= FLICK_MIN_PULL;
      if (push.amount >= this.options.touchThreshold || flick) {
        this.animateTo(push.target);
      } else {
        this.glideTo(push.origin);
      }
      return;
    }
    if (touch.dragging && !touch.spent && Math.sign(velocity) !== touch.lockedDirection) {
      this.fling(velocity);
    }
  }

  /** Scroll speed (px/ms, positive is down) over the last moments of the touch. */
  private releaseVelocity(touch: TouchGesture, now: number): number {
    const samples = touch.samples;
    const first = samples[0];
    const last = samples[samples.length - 1];
    if (now - last.t > VELOCITY_WINDOW_MS || last.t === first.t) {
      return 0;
    }
    return (first.y - last.y) / (last.t - first.t);
  }

  /** Momentum after a flick, stopping exactly at the current section's edges. */
  private fling(velocity: number): void {
    const stops = this.stops();
    const i = this.indexAt(stops, this.current);
    const start = stops[i];
    const end = this.regionEnd(stops, i);
    let speed = velocity;
    let last = this.win.performance.now();

    const step = (now: number): void => {
      const dt = Math.min(64, now - last);
      last = now;
      const y = Math.min(end, Math.max(start, this.current + speed * dt));
      speed *= Math.exp(-dt / FLING_DECAY_MS);
      this.current = this.desired = y;
      this.write(y);
      const done = y === start || y === end || Math.abs(speed) < 0.02;
      this.flingFrame = done ? 0 : this.win.requestAnimationFrame(step);
    };
    this.flingFrame = this.win.requestAnimationFrame(step);
  }

  private stopFling(): void {
    this.win.cancelAnimationFrame(this.flingFrame);
    this.flingFrame = 0;
  }

  /** A touch grabs the page mid-glide; a spring-back in progress becomes a pull again. */
  private catchGlide(): void {
    if (!this.smoothingFrame) {
      return;
    }
    this.win.cancelAnimationFrame(this.smoothingFrame);
    this.smoothingFrame = 0;
    const origin = this.desired;
    const direction = Math.sign(this.current - origin);
    const target = direction !== 0 ? this.nextFrame(origin, direction) : null;
    const stops = this.stops();
    const i = this.indexAt(stops, origin);
    const outOfFrame = direction > 0 ? this.current > this.regionEnd(stops, i) + EDGE : this.current < stops[i] - EDGE;
    if (target !== null && outOfFrame) {
      const amount = Math.abs(this.current - origin) / this.options.touchResistance;
      this.push = { origin, target, direction, amount };
    } else {
      this.desired = this.current;
    }
  }

  private isAtPageTop(): boolean {
    return !this.animating && !this.push && this.current <= EDGE && this.win.scrollY <= EDGE;
  }

  private isZoomed(): boolean {
    return (this.win.visualViewport?.scale ?? 1) > 1.01;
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
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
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
      // Move focus like native anchors do, for keyboard and assistive tech users.
      if (!target.hasAttribute('tabindex')) {
        target.setAttribute('tabindex', '-1');
      }
      target.focus({ preventScroll: true });
    });
  }

  private onScrollToTop(event: Event): void {
    event.preventDefault();
    this.push = null;
    clearTimeout(this.pushTimer);
    this.animateTo(0);
  }

  // --- Scroll sync --------------------------------------------------------

  /** Picks up scrolling we did not cause (scrollbar drag, find-in-page, focus changes). */
  private onScroll(): void {
    if (this.animating || this.smoothingFrame || this.flingFrame || this.push || this.touch) {
      return;
    }
    const y = this.win.scrollY;
    if (Math.abs(y - this.lastWritten) > EDGE) {
      this.current = this.desired = this.lastWritten = y;
    }
  }

  /** Whenever scrolling comes to rest out of frame, glide to the nearest section edge. */
  private settle(): void {
    if (this.animating || this.smoothingFrame || this.flingFrame || this.push || this.touch) {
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
    this.stopFling();
    this.desired = Math.min(this.maxScroll(), Math.max(0, y));
    if (!this.smoothingFrame) {
      this.lastFrameTime = this.win.performance.now();
      this.smoothingFrame = this.win.requestAnimationFrame(this.smoothStep);
    }
  }

  /** Moves the page straight to `y`, following a finger. */
  private jump(y: number): void {
    this.win.cancelAnimationFrame(this.smoothingFrame);
    this.smoothingFrame = 0;
    this.current = this.desired = Math.min(this.maxScroll(), Math.max(0, y));
    this.write(this.current);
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
    this.stopFling();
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
