/**
 * Adds `is-inview` to each element on first view, and `reveal-ready` to `<html>`.
 * Browser-only (call in `afterNextRender`); returns a cleanup function.
 */
export function observeReveals(doc: Document, selector: string): () => void {
  const view = doc.defaultView;
  if (!view || !('IntersectionObserver' in view)) {
    return () => undefined;
  }

  const observer = new view.IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-inview');
          obs.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -12% 0px', threshold: 0.1 }
  );

  doc.documentElement.classList.add('reveal-ready');
  doc.querySelectorAll<HTMLElement>(selector).forEach((el) => observer.observe(el));

  return () => observer.disconnect();
}
