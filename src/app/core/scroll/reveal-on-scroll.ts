/** Share of the viewport, from the bottom, that an element must clear before it reveals. */
const BOTTOM_TRIM = 0.12;
const THRESHOLD = 0.1;

/**
 * Adds `is-inview` to each element on first view, and `reveal-ready` to `<html>`.
 * Browser-only (call in `afterNextRender`); returns a cleanup function.
 */
export function observeReveals(doc: Document, selector: string): () => void {
  const view = doc.defaultView;
  if (!view || !('IntersectionObserver' in view)) {
    return () => undefined;
  }

  const reveal = (el: Element): void => {
    el.classList.add('is-inview');
    trimmed.unobserve(el);
    edge.unobserve(el);
  };

  // Near the page end, even a full scroll leaves an element inside the trimmed strip.
  const neverClearsTrim = (el: Element): boolean => {
    const box = el.getBoundingClientRect();
    const maxScroll = doc.documentElement.scrollHeight - view.innerHeight;
    const trimLine = maxScroll + view.innerHeight * (1 - BOTTOM_TRIM);
    return box.top + view.scrollY + box.height * THRESHOLD > trimLine;
  };

  const trimmed = new view.IntersectionObserver(
    (entries) => entries.filter((entry) => entry.isIntersecting).forEach((entry) => reveal(entry.target)),
    { rootMargin: `0px 0px -${BOTTOM_TRIM * 100}% 0px`, threshold: THRESHOLD }
  );
  const edge = new view.IntersectionObserver(
    (entries) =>
      entries
        .filter((entry) => entry.isIntersecting && neverClearsTrim(entry.target))
        .forEach((entry) => reveal(entry.target)),
    { threshold: THRESHOLD }
  );

  doc.documentElement.classList.add('reveal-ready');
  doc.querySelectorAll<HTMLElement>(selector).forEach((el) => {
    trimmed.observe(el);
    edge.observe(el);
  });

  return () => {
    trimmed.disconnect();
    edge.disconnect();
  };
}
