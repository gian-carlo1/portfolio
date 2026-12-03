import { langFromUrl, localizeUrl, stripLang } from './language';

describe('language URLs', () => {
  it('should read the language from the path prefix only', () => {
    expect(langFromUrl('/')).toBe('en');
    expect(langFromUrl('/cv#top')).toBe('en');
    expect(langFromUrl('/it')).toBe('it');
    expect(langFromUrl('/it#work')).toBe('it');
    expect(langFromUrl('/it/how-its-built')).toBe('it');
    expect(langFromUrl('/item')).toBe('en');
  });

  it('should strip the prefix, keeping the fragment', () => {
    expect(stripLang('/it')).toBe('/');
    expect(stripLang('/it#work')).toBe('/#work');
    expect(stripLang('/it/cv?x=1')).toBe('/cv?x=1');
    expect(stripLang('/cv')).toBe('/cv');
  });

  it('should open the same page in either language', () => {
    expect(localizeUrl('/', 'it')).toBe('/it');
    expect(localizeUrl('/#about', 'it')).toBe('/it#about');
    expect(localizeUrl('/how-its-built#agents', 'it')).toBe('/it/how-its-built#agents');
    expect(localizeUrl('/it/cv', 'it')).toBe('/it/cv');
    expect(localizeUrl('/it#work', 'en')).toBe('/#work');
    expect(localizeUrl('/it/cv', 'en')).toBe('/cv');
  });
});
