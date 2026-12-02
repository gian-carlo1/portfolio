import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomePageComponent } from './home-page.component';

describe('HomePageComponent', () => {
  function render(): HTMLElement {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const fixture = TestBed.createComponent(HomePageComponent);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('should render every section as a direct child of <main>, in page order', () => {
    const main = render();
    const ids = Array.from(main.querySelectorAll(':scope > section[id]')).map((section) => section.id);

    expect(ids).toEqual(['home', 'about', 'experience', 'work', 'contact']);
  });

  it('should render About, Experience & Education, and Projects sections from CV data', () => {
    const text = render().textContent;

    expect(text).toContain('About me');
    expect(text).toContain('Experience & education');
    expect(text).toContain('Latest projects');
    expect(text).toContain('Experis S.r.l. — DXC Technology');
    expect(text).toContain('Università Telematica Pegaso');
    expect(text).toContain('Sports Illicit Reporting Portal');
  });

  it('should open the hero with a badge linking to the case study', () => {
    const hero = render().querySelector('#home');
    const badge = hero?.querySelector('a.conic-badge');

    expect(badge?.getAttribute('href')).toBe('/how-its-built');
    expect(badge?.textContent).toContain('This site was built by AI agents');
    expect(hero?.querySelector('.avatar-ring')).toBeNull();
  });

  it('should lead the projects with a card linking to the case study', () => {
    const card = render().querySelector('#work .build-story-card');

    expect(card?.querySelector('h3')?.textContent).toBe('This portfolio');
    expect(card?.querySelector('a.story-cta')?.getAttribute('href')).toBe('/how-its-built');
  });
});
