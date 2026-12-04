import { Route, Routes } from '@angular/router';
import { Lang, LANGS, localizeUrl } from './core/i18n/language';
import { BUILD_STORY_PATH } from './data/build-story-content';
import { CV_PATH } from './data/cv-content';
import { PRIVACY_PATH } from './data/privacy-content';
import { SITE_CONTENT } from './data/site-content';
import { HomePageComponent } from './pages/home/home-page.component';

/** The pages in `lang`, under its URL prefix; `data.page` names the page across languages. */
function pageRoutes(lang: Lang): Route[] {
  const { portfolio, story, privacy } = SITE_CONTENT[lang];
  const at = (path: string): string => localizeUrl(path, lang).slice(1);
  return [
    { path: at('/'), title: portfolio.profile.pageTitle, data: { page: 'home' }, component: HomePageComponent },
    {
      path: at(BUILD_STORY_PATH),
      title: story.meta.title,
      data: { page: 'story' },
      loadComponent: () =>
        import('./pages/build-story/build-story-page.component').then((m) => m.BuildStoryPageComponent),
    },
    {
      path: at(CV_PATH),
      title: portfolio.ui.cv.title,
      data: { page: 'cv' },
      loadComponent: () => import('./pages/cv/cv-page.component').then((m) => m.CvPageComponent),
    },
    {
      path: at(PRIVACY_PATH),
      title: privacy.metaTitle,
      data: { page: 'privacy' },
      loadComponent: () => import('./pages/privacy/privacy-page.component').then((m) => m.PrivacyPageComponent),
    },
  ];
}

export const routes: Routes = [...LANGS.flatMap(pageRoutes), { path: '**', redirectTo: '' }];
