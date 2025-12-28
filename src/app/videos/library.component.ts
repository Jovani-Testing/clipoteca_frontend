import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Category, CategoryService } from '../core/services/category.service';
import { Video, VideoService } from '../core/services/video.service';

@Component({
  selector: 'app-library',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatSnackBarModule
  ],
  template: `
    <div class="page">
      <div class="header">
        <h2>Biblioteca</h2>
      </div>

      <mat-card class="filters">
        <mat-card-content>
          <div class="grid">
            <mat-form-field appearance="outline">
              <mat-label>Categoria</mat-label>
              <mat-select [formControl]="filters.controls.categoryId">
                <mat-option [value]="null">Todas</mat-option>
                <mat-option *ngFor="let c of categories" [value]="c.id">{{ c.name }}</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Buscar</mat-label>
              <input matInput [formControl]="filters.controls.q" placeholder="Título..." />
            </mat-form-field>

            <button mat-raised-button color="primary" (click)="load()" [disabled]="loading">
              <mat-icon>refresh</mat-icon>
              Atualizar
            </button>
          </div>
        </mat-card-content>
      </mat-card>

      <div class="list" *ngIf="!loading; else loadingTpl">
        <mat-card class="video" *ngFor="let v of videos">
          <img class="thumb" [src]="v.thumbnailUrl" [alt]="v.title" />
          <div class="meta">
            <div class="title">{{ v.title }}</div>
            <div class="sub">{{ v.categoryName }}</div>
          </div>
          <div class="actions">
            <a mat-icon-button color="primary" [href]="v.url" target="_blank" rel="noopener" aria-label="Abrir">
              <mat-icon>open_in_new</mat-icon>
            </a>
            <button mat-icon-button color="warn" (click)="remove(v)" aria-label="Excluir">
              <mat-icon>delete</mat-icon>
            </button>
          </div>
        </mat-card>

        <div class="empty" *ngIf="videos.length === 0">
          <p>Nenhum vídeo salvo ainda.</p>
        </div>
      </div>

      <ng-template #loadingTpl>
        <div class="loading">
          <mat-spinner diameter="40"></mat-spinner>
        </div>
      </ng-template>
    </div>
  `,
  styles: [
    `
      .page {
        padding: 16px;
      }
      .header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-bottom: 12px;
      }
      .filters {
        margin-bottom: 12px;
      }
      .grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 12px;
      }
      @media (min-width: 700px) {
        .grid {
          grid-template-columns: 220px 1fr auto;
          align-items: center;
        }
      }
      .list {
        display: grid;
        gap: 12px;
      }
      .video {
        display: grid;
        grid-template-columns: 120px 1fr auto;
        gap: 12px;
        align-items: center;
        padding: 12px;
      }
      .thumb {
        width: 120px;
        height: 72px;
        object-fit: cover;
        border-radius: 8px;
      }
      .title {
        font-weight: 600;
      }
      .sub {
        font-size: 12px;
        opacity: 0.8;
        margin-top: 2px;
      }
      .actions {
        display: flex;
        gap: 4px;
      }
      .loading {
        display: grid;
        place-items: center;
        padding: 24px;
      }
      .empty {
        text-align: center;
        opacity: 0.8;
        padding: 24px 0;
      }
    `
  ]
})
export class LibraryComponent {
  private readonly categoryService = inject(CategoryService);
  private readonly videoService = inject(VideoService);
  private readonly fb = inject(FormBuilder);
  private readonly snack = inject(MatSnackBar);

  categories: Category[] = [];
  videos: Video[] = [];
  loading = false;

  filters = this.fb.nonNullable.group({
    categoryId: this.fb.control<string | null>(null),
    q: this.fb.control<string | null>(null)
  });

  ngOnInit(): void {
    this.refreshCategories();
    this.load();
  }

  refreshCategories(): void {
    this.categoryService.list().subscribe({
      next: (cats) => (this.categories = cats),
      error: () => this.snack.open('Falha ao carregar categorias', 'Fechar', { duration: 2500 })
    });
  }

  load(): void {
    if (this.loading) return;
    this.loading = true;

    const { categoryId, q } = this.filters.getRawValue();
    this.videoService.list({ categoryId, q }).subscribe({
      next: (items) => {
        this.videos = items;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.snack.open('Falha ao carregar vídeos', 'Fechar', { duration: 2500 });
      }
    });
  }

  remove(v: Video): void {
    if (this.loading) return;
    this.loading = true;

    this.videoService.delete(v.id).subscribe({
      next: () => {
        this.videos = this.videos.filter((x) => x.id !== v.id);
        this.loading = false;
        this.snack.open('Vídeo removido', 'OK', { duration: 1500 });
      },
      error: () => {
        this.loading = false;
        this.snack.open('Falha ao remover vídeo', 'Fechar', { duration: 2500 });
      }
    });
  }
}
