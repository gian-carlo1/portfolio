import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.removeItem('portfolio-theme');
    document.documentElement.removeAttribute('data-theme');
    TestBed.configureTestingModule({});
  });

  it('should be created', () => {
    const service = TestBed.inject(ThemeService);
    expect(service).toBeTruthy();
  });

  it('should toggle between dark and light themes and update data-theme', () => {
    const service = TestBed.inject(ThemeService);
    const initial = service.theme();
    service.toggleTheme();
    const expected = initial === 'dark' ? 'light' : 'dark';

    expect(service.theme()).toBe(expected);
    expect(document.documentElement.getAttribute('data-theme')).toBe(expected);
  });
});
