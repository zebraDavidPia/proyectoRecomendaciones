import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
    {
        path: '',
        loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent),
    },
    {
        path: 'search',
        loadComponent: () => import('./features/search/search.component').then(m => m.SearchComponent),
    },
    {
        path: 'movie/:id',
        loadComponent: () => import('./features/detail/detail.component').then(m => m.DetailComponent),
        data: { type: 'movie' },
    },
    {
        path: 'tv/:id',
        loadComponent: () => import('./features/detail/detail.component').then(m => m.DetailComponent),
        data: { type: 'tv' },
    },
    {
        path: 'login',
        loadComponent: () => import('./features/auth/login/login.component').then(m => m.LoginComponent),
    },
    {
        path: 'register',
        loadComponent: () => import('./features/auth/register/register.component').then(m => m.RegisterComponent),
    },
    {
        path: 'playlists',
        loadComponent: () => import('./features/playlists/playlist-list/playlist-list.component').then(m => m.PlaylistListComponent),
        canActivate: [authGuard],
    },
    {
        path: 'playlists/:id',
        loadComponent: () => import('./features/playlists/playlist-detail/playlist-detail.component').then(m => m.PlaylistDetailComponent),
        canActivate: [authGuard],
    },
    {
        path: 'profile',
        loadComponent: () => import('./features/profile/profile.component').then(m => m.ProfileComponent),
        canActivate: [authGuard],
    },
    {
        path: '**',
        redirectTo: '',
    },
];
