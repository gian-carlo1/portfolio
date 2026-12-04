export const PRIVACY_PATH = '/privacy';

/** Plain text, or a link inside a paragraph. */
export type PrivacyInline = string | { readonly text: string; readonly href: string };

export type PrivacyBlock =
  | { readonly kind: 'p'; readonly parts: readonly PrivacyInline[] }
  | { readonly kind: 'list'; readonly items: readonly string[] };

export interface PrivacySection {
  readonly id: string;
  readonly heading: string;
  readonly blocks: readonly PrivacyBlock[];
}

/** The privacy notice in one language. */
export interface PrivacyText {
  readonly title: string;
  readonly metaTitle: string;
  readonly description: string;
  readonly back: string;
  readonly updated: string;
  readonly intro: string;
  readonly sections: readonly PrivacySection[];
}

export const p = (...parts: PrivacyInline[]): PrivacyBlock => ({ kind: 'p', parts });
export const list = (...items: string[]): PrivacyBlock => ({ kind: 'list', items });

export const GARANTE_URL = 'https://www.garanteprivacy.it';
