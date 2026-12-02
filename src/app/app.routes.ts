import { Routes } from '@angular/router';
import { BUILD_STORY_META, BUILD_STORY_PATH } from './data/build-story-content';
import { PORTFOLIO_PROFILE } from './data/portfolio-content';
import { HomePageComponent } from './pages/home/home-page.component';

export const routes: Routes = [
  { path: '', title: PORTFOLIO_PROFILE.pageTitle, component: HomePageComponent },
  {
    path: BUILD_STORY_PATH.slice(1),
    title: BUILD_STORY_META.title,
    loadComponent: () =>
      import('./pages/build-story/build-story-page.component').then((m) => m.BuildStoryPageComponent),
  },
  { path: '**', redirectTo: '' },
];
