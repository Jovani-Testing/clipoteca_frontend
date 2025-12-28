import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { Category, CategoryService } from '../core/services/category.service';
import { VideoService } from '../core/services/video.service';
import { YoutubeService, YoutubeVideoItem } from '../core/services/youtube.service';

@Component({
  selector: 'app-youtube-search',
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
        <h2>Buscar no YouTube</h2>
      </div>

      <mat-card class="search">
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSearch()" class="grid">
            <mat-form-field appearance="outline">
              <mat-label>Buscar</mat-label>
              <input matInput formControlName="q" placeholder="Ex: java" />
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Ordenação</mat-label>
              <mat-select formControlName="order">
                <mat-option value="relevance">Relevância</mat-option>
                <mat-option value="views">Mais visualizados</mat-option>
              </mat-select>
            </mat-form-field>

            <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || loading">
              <mat-icon *ngIf="!loading">search</mat-icon>
              <ng-container *ngIf="!loading">Buscar</ng-container>
              <ng-container *ngIf="loading"><mat-spinner diameter="18"></mat-spinner></ng-container>
            </button>
          </form>
        </mat-card-content>
      </mat-card>

      <div class="results" *ngIf="!loading; else loadingTpl">
        <mat-card class="item" *ngFor="let it of items">
          <img class="thumb" [src]="it.thumbnailUrl" [alt]="it.title" />
          <div class="meta">
            <div class="title">{{ it.title }}</div>
            <div class="row">
              <mat-form-field appearance="outline" class="category">
                <mat-label>Categoria</mat-label>
                <mat-select [(value)]="selectedCategoryId">
                  <mat-option *ngFor="let c of categories" [value]="c.id">{{ c.name }}</mat-option>
                </mat-select>
              </mat-form-field>

              <button mat-raised-button color="primary" (click)="save(it)" [disabled]="!selectedCategoryId">
                Salvar
              </button>
            </div>
          </div>
        </mat-card>

        <div class="empty" *ngIf="items.length === 0">
          <p>Faça uma busca para ver resultados.</p>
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
        margin-bottom: 12px;
      }
      .search {
        margin-bottom: 12px;
      }
      .grid {
        display: grid;
        grid-template-columns: 1fr;
        gap: 12px;
        align-items: center;
      }
      @media (min-width: 700px) {
        .grid {
          grid-template-columns: 1fr 220px auto;
        }
      }
      .results {
        display: grid;
        gap: 12px;
      }
      .item {
        display: grid;
        grid-template-columns: 120px 1fr;
        gap: 12px;
        padding: 12px;
        align-items: center;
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
      .row {
        display: flex;
        align-items: center;
        gap: 12px;
        margin-top: 8px;
      }
      .category {
        flex: 1;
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
export class YoutubeSearchComponent {
  private readonly fb = inject(FormBuilder);
  private readonly youtube = inject(YoutubeService);
  private readonly categoriesService = inject(CategoryService);
  private readonly videos = inject(VideoService);
  private readonly snack = inject(MatSnackBar);

  loading = false;
  items: YoutubeVideoItem[] = [];
  categories: Category[] = [];
  selectedCategoryId: string | null = null;

  form = this.fb.nonNullable.group({
    q: ['', [Validators.required]],
    order: this.fb.nonNullable.control<'relevance' | 'views'>('relevance')
  });

  ngOnInit(): void {
    this.categoriesService.list().subscribe({
      next: (cats) => {
        this.categories = cats;
        this.selectedCategoryId = cats[0]?.id ?? null;
      },
      error: () => this.snack.open('Falha ao carregar categorias', 'Fechar', { duration: 2500 })
    });
  }

  onSearch(): void {
    if (this.form.invalid || this.loading) return;
    this.loading = true;

    const { q, order } = this.form.getRawValue();
    this.youtube.search(q, order ?? undefined).subscribe({
      next: (res) => {
        this.items = res.items;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.snack.open(err?.error?.message ?? 'Falha ao buscar no YouTube', 'Fechar', { duration: 3000 });
      }
    });
  }

  save(it: YoutubeVideoItem): void {
    if (!this.selectedCategoryId) return;

    const url = `https://www.youtube.com/watch?v=${it.videoId}`;
    this.videos
      .create({
        url,
        title: it.title,
        categoryId: this.selectedCategoryId
      })
      .subscribe({
        next: () => this.snack.open('Salvo na biblioteca', 'OK', { duration: 1500 }),
        error: (err) => this.snack.open(err?.error?.message ?? 'Falha ao salvar', 'Fechar', { duration: 2500 })
      });
  }
}
