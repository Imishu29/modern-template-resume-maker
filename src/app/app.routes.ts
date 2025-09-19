import { Routes } from '@angular/router';
import { TemplateSelectionComponent } from './components/template-selection/template-selection.component';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/landing/landing.component').then(m => m.LandingComponent)
  },
  {
    path: 'templates',
   component:TemplateSelectionComponent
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