import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatToolbarModule, MatIconModule, MatButtonModule],
  template: `
    <div class="shell">
      <div class="content">
        <router-outlet />
      </div>

      <mat-toolbar class="bottom-nav" color="primary">
        <a mat-button routerLink="/library" routerLinkActive="active" aria-label="Biblioteca">
          <mat-icon>video_library</mat-icon>
          <span>Biblioteca</span>
        </a>
        <a mat-button routerLink="/search" routerLinkActive="active" aria-label="Buscar">
          <mat-icon>search</mat-icon>
          <span>Buscar</span>
        </a>
        <a mat-button routerLink="/new" routerLinkActive="active" aria-label="Novo Link">
          <mat-icon>add_circle</mat-icon>
          <span>Novo</span>
        </a>
        <a mat-button routerLink="/profile" routerLinkActive="active" aria-label="Perfil">
          <mat-icon>person</mat-icon>
          <span>Perfil</span>
        </a>
      </mat-toolbar>
    </div>
  `,
  styles: [
    `
      .shell {
        min-height: 100vh;
        display: flex;
        flex-direction: column;
      }

      .content {
        flex: 1;
        padding-bottom: 64px;
      }

      .bottom-nav {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        height: 64px;
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 0;
        justify-items: stretch;
        padding: 0;
      }

      .bottom-nav a {
        height: 64px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        line-height: 1;
        font-size: 12px;
        border-radius: 0;
      }

      .bottom-nav a mat-icon {
        margin: 0;
      }

      .bottom-nav a.active {
        background: rgba(255, 255, 255, 0.12);
      }
    `
  ]
})
export class ShellComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly isLoggedIn = computed(() => this.auth.isLoggedIn());

  logout(): void {
    this.auth.logout();
    void this.router.navigateByUrl('/login');
  }
}
