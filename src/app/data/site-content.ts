import { Lang } from '../core/i18n/language';
import { BuildStoryText } from './build-story-content';
import { EN_BUILD_STORY } from './en/build-story';
import { EN_PORTFOLIO } from './en/portfolio';
import { IT_BUILD_STORY } from './it/build-story';
import { IT_PORTFOLIO } from './it/portfolio';
import { PortfolioText } from './portfolio-content';

export interface SiteContent {
  readonly portfolio: PortfolioText;
  readonly story: BuildStoryText;
}

/** All site copy by language; both ship in the main bundle so switching is synchronous. */
export const SITE_CONTENT: Record<Lang, SiteContent> = {
  en: { portfolio: EN_PORTFOLIO, story: EN_BUILD_STORY },
  it: { portfolio: IT_PORTFOLIO, story: IT_BUILD_STORY },
};
