import { Injectable, signal } from '@angular/core';

/**
 * Tracks which page section is currently in view, shared by the primary nav and the section dots.
 */
@Injectable({ providedIn: 'root' })
export class ActiveSectionService {
  private readonly activeId = signal<string>('about');

  /** Id of the section currently in view. */
  readonly activeSection = this.activeId.asReadonly();

  set(sectionId: string): void {
    this.activeId.set(sectionId);
  }

  /**
   * Follows the section that fills most of the middle of the viewport.
   *
   * Browser-only: call inside `afterNextRender`. Returns a cleanup function.
   */
  observe(doc: Document, selector = 'main section[id]'): () => void {
    const view = doc.defaultView;
    const sections = doc.querySelectorAll<HTMLElement>(selector);
    if (!view || !('IntersectionObserver' in view) || sections.length === 0) {
      return () => undefined;
    }

    const observer = new view.IntersectionObserver(
      (entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting);
        if (visible.length === 0) {
          return;
        }
        const topEntry = visible.reduce((best, current) =>
          current.intersectionRatio > best.intersectionRatio ? current : best
        );
        if (topEntry.target.id) {
          this.activeId.set(topEntry.target.id);
        }
      },
      { rootMargin: '-40% 0px -45% 0px', threshold: [0, 0.25, 0.5, 0.75, 1] }
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }
}
