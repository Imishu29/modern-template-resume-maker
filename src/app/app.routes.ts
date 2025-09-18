import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/landing/landing.component').then(m => m.LandingComponent)
  },
  {
    path: 'templates',
    loadComponent: () => import('./components/template-selection/template-selection.component').then(m => m.TemplateSelectionComponent)
  },
  {
    path: 'editor',
    loadComponent: () => import('./components/editor/editor.component').then(m => m.EditorComponent)
  },
  {
    path: '**',
    redirectTo: ''
  }
];