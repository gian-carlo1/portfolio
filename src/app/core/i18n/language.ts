export type Lang = 'en' | 'it';

/** Every supported language; English is the default and has no URL prefix. */
export const LANGS: readonly Lang[] = ['en', 'it'];

export const DEFAULT_LANG: Lang = 'en';

/** Value for `og:locale`. */
export const OG_LOCALES: Record<Lang, string> = { en: 'en_US', it: 'it_IT' };

const IT_PREFIX = '/it';

/** Splits a URL into its path and the `?query#fragment` that follows it. */
function splitUrl(url: string): [path: string, rest: string] {
  const at = url.search(/[?#]/);
  return at < 0 ? [url, ''] : [url.slice(0, at), url.slice(at)];
}

/** Language of a site URL, read from its path prefix. */
export function langFromUrl(url: string): Lang {
  const [path] = splitUrl(url);
  return path === IT_PREFIX || path.startsWith(`${IT_PREFIX}/`) ? 'it' : DEFAULT_LANG;
}

/** The URL without its language prefix: `/it/cv#x` → `/cv#x`. */
export function stripLang(url: string): string {
  const [path, rest] = splitUrl(url);
  if (langFromUrl(path) === DEFAULT_LANG) {
    return url;
  }
  return (path.slice(IT_PREFIX.length) || '/') + rest;
}

/** The same page in `lang`: `/cv#x` → `/it/cv#x`. */
export function localizeUrl(url: string, lang: Lang): string {
  const [path, rest] = splitUrl(stripLang(url));
  if (lang === DEFAULT_LANG) {
    return path + rest;
  }
  return (path === '/' ? IT_PREFIX : IT_PREFIX + path) + rest;
}
