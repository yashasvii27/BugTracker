import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then(m => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.component').then(m => m.RegisterComponent)
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent),
    canActivate: [authGuard]
  },
  {
    path: 'bugs',
    loadComponent: () => import('./pages/bugs/bug-list/bug-list.component').then(m => m.BugListComponent),
    canActivate: [authGuard]
  },
  {
    path: 'bugs/create',
    loadComponent: () => import('./pages/bugs/bug-create/bug-create.component').then(m => m.BugCreateComponent),
    canActivate: [authGuard]
  },
  {
    path: 'bugs/:id',
    loadComponent: () => import('./pages/bugs/bug-detail/bug-detail.component').then(m => m.BugDetailComponent),
    canActivate: [authGuard]
  },
  {
    path: 'projects',
    loadComponent: () => import('./pages/projects/projects.component').then(m => m.ProjectsComponent),
    canActivate: [authGuard]
  },
  {
    path: 'users',
    loadComponent: () => import('./pages/users/users.component').then(m => m.UsersComponent),
    canActivate: [authGuard, adminGuard]
  },
  { path: '**', redirectTo: '/dashboard' }
];
