import { TestBed } from '@angular/core/testing';
import { EN_PORTFOLIO } from '../../data/en/portfolio';
import { AboutSectionComponent } from './about-section.component';

describe('AboutSectionComponent', () => {
  function render(): HTMLElement {
    const fixture = TestBed.createComponent(AboutSectionComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should group skills under their category headings', () => {
    const headings = Array.from(render().querySelectorAll('.skill-group h4')).map((h) =>
      h.textContent?.replace('Main focus', '').trim()
    );
    expect(headings).toEqual(EN_PORTFOLIO.skillGroups.map((group) => group.label));
  });

  it('should lead with the featured Frontend group', () => {
    const first = render().querySelector('.skill-group');

    expect(first?.classList).toContain('is-featured');
    expect(first?.querySelector('h4')?.textContent).toContain('Frontend');
    expect(first?.querySelector('.skill-group-badge')?.textContent).toBe('Main focus');
  });

  it('should mark core skills with text as well as styling', () => {
    const core = render().querySelectorAll('.skill-pill.is-core');
    const expected = EN_PORTFOLIO.skillGroups.flatMap((group) => group.skills).filter((skill) => skill.core).length;

    expect(core.length).toBe(expected);
    core.forEach((pill) => expect(pill.querySelector('.visually-hidden')?.textContent).toContain('core skill'));
  });

  it('should list spoken languages and replace the repeated education card with how I work', () => {
    const about = render();

    EN_PORTFOLIO.spokenLanguages.forEach((language) => expect(about.textContent).toContain(language.name));
    expect(about.querySelector('#how-i-work-heading')?.textContent).toBe('How I work');
    expect(about.textContent).not.toContain('Education & Focus');
  });
});
