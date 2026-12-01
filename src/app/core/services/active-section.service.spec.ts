import { TestBed } from '@angular/core/testing';
import { ActiveSectionService } from './active-section.service';

describe('ActiveSectionService', () => {
  let service: ActiveSectionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ActiveSectionService);
  });

  it('should start on the About section', () => {
    expect(service.activeSection()).toBe('about');
  });

  it('should update the active section', () => {
    service.set('contact');
    expect(service.activeSection()).toBe('contact');
  });

  it('should return a no-op cleanup when there are no sections to observe', () => {
    const doc = document.implementation.createHTMLDocument('empty');
    const cleanup = service.observe(doc);
    expect(() => cleanup()).not.toThrow();
  });
});
