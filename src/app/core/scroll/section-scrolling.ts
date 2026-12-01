import { SectionScroller } from './section-scroller';

/** Mouse/trackpad users on larger screens who have not asked for reduced motion. */
const SECTION_SCROLL_MEDIA =
  '(hover: hover) and (pointer: fine) and (min-width: 768px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)';

/**
 * Eased, deliberate section-to-section scrolling for mouse/trackpad users on larger screens.
 * Touch devices and reduced-motion users keep native scrolling with CSS snap.
 * The scroller is created and destroyed as the media query starts or stops matching.
 *
 * Browser-only: call inside `afterNextRender`. Returns a cleanup function.
 */
export function enableSectionScrolling(doc: Document, sectionSelector = 'main > section[id]'): () => void {
  const view = doc.defaultView;
  if (!view?.matchMedia) {
    return () => undefined;
  }

  const query = view.matchMedia(SECTION_SCROLL_MEDIA);
  let scroller: SectionScroller | null = null;
  const sync = (): void => {
    if (query.matches && !scroller) {
      scroller = new SectionScroller(view, doc, () => Array.from(doc.querySelectorAll<HTMLElement>(sectionSelector)));
    } else if (!query.matches && scroller) {
      scroller.destroy();
      scroller = null;
    }
  };

  sync();
  query.addEventListener('change', sync);
  return () => {
    query.removeEventListener('change', sync);
    scroller?.destroy();
    scroller = null;
  };
}
