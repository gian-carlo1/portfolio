import { SectionScroller } from './section-scroller';

/** Mouse/trackpad users on larger screens, and touch screens, who have not asked for reduced motion. */
const SECTION_SCROLL_MEDIA = [
  '(hover: hover) and (pointer: fine) and (min-width: 768px) and (min-height: 640px) and (prefers-reduced-motion: no-preference)',
  '(pointer: coarse) and (prefers-reduced-motion: no-preference)',
].join(', ');

/**
 * Runs the section scroller while the media query matches; others keep native scrolling with CSS snap.
 * Browser-only (call in `afterNextRender`); returns a cleanup function.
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
