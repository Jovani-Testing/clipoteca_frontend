import { Routes } from '@angular/router';

import { authGuard } from './core/guards/auth.guard';
import { LoginComponent } from './auth/login.component';
import { RegisterComponent } from './auth/register.component';
import { ShellComponent } from './shell/shell.component';
import { LibraryComponent } from './videos/library.component';
import { YoutubeSearchComponent } from './youtube/youtube-search.component';
import { NewLinkComponent } from './videos/new-link.component';
import { ProfileComponent } from './auth/profile.component';

export const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  {
    path: '',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'library' },
      { path: 'library', component: LibraryComponent },
      { path: 'search', component: YoutubeSearchComponent },
      { path: 'new', component: NewLinkComponent },
      { path: 'profile', component: ProfileComponent }
    ]
  },
  { path: '**', redirectTo: '' }
];
