import { Lang } from '../core/i18n/language';
import { BuildStoryText } from './build-story-content';
import { EN_BUILD_STORY } from './en/build-story';
import { EN_PORTFOLIO } from './en/portfolio';
import { IT_BUILD_STORY } from './it/build-story';
import { IT_PORTFOLIO } from './it/portfolio';
import { EN_PRIVACY } from './en/privacy';
import { IT_PRIVACY } from './it/privacy';
import { PortfolioText } from './portfolio-content';
import { PrivacyText } from './privacy-content';

export interface SiteContent {
  readonly portfolio: PortfolioText;
  readonly story: BuildStoryText;
  readonly privacy: PrivacyText;
}

/** All site copy by language; both ship in the main bundle so switching is synchronous. */
export const SITE_CONTENT: Record<Lang, SiteContent> = {
  en: { portfolio: EN_PORTFOLIO, story: EN_BUILD_STORY, privacy: EN_PRIVACY },
  it: { portfolio: IT_PORTFOLIO, story: IT_BUILD_STORY, privacy: IT_PRIVACY },
};
