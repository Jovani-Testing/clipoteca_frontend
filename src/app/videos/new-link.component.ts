import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Category, CategoryService } from '../core/services/category.service';
import { VideoService } from '../core/services/video.service';

@Component({
  selector: 'app-new-link',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="page">
      <mat-card>
        <mat-card-title>Novo Link</mat-card-title>
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field appearance="outline" class="full">
              <mat-label>Link do YouTube</mat-label>
              <input matInput formControlName="url" placeholder="https://www.youtube.com/watch?v=..." />
            </mat-form-field>

            <mat-form-field appearance="outline" class="full">
              <mat-label>Título (opcional)</mat-label>
              <input matInput formControlName="title" />
            </mat-form-field>

            <mat-form-field appearance="outline" class="full">
              <mat-label>Categoria</mat-label>
              <mat-select formControlName="categoryId">
                <mat-option *ngFor="let c of categories" [value]="c.id">{{ c.name }}</mat-option>
              </mat-select>
            </mat-form-field>

            <div class="row">
              <button mat-stroked-button type="button" (click)="createCategory()" [disabled]="loading">Nova categoria</button>
              <span class="spacer"></span>
              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || loading">
                <ng-container *ngIf="!loading">Salvar</ng-container>
                <ng-container *ngIf="loading"><mat-spinner diameter="18"></mat-spinner></ng-container>
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .page {
        padding: 16px;
      }
      .full {
        width: 100%;
      }
      .row {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .spacer {
        flex: 1;
      }
    `
  ]
})
export class NewLinkComponent {
  private readonly fb = inject(FormBuilder);
  private readonly categoriesService = inject(CategoryService);
  private readonly videoService = inject(VideoService);
  private readonly snack = inject(MatSnackBar);

  categories: Category[] = [];
  loading = false;

  form = this.fb.nonNullable.group({
    url: ['', [Validators.required]],
    title: [''],
    categoryId: ['', [Validators.required]],
    note: ['']
  });

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoriesService.list().subscribe({
      next: (cats) => {
        this.categories = cats;
        if (!this.form.controls.categoryId.value && cats.length > 0) {
          this.form.controls.categoryId.setValue(cats[0].id);
        }
      },
      error: () => this.snack.open('Falha ao carregar categorias', 'Fechar', { duration: 2500 })
    });
  }

  createCategory(): void {
    const name = prompt('Nome da categoria:');
    if (!name) return;

    this.categoriesService.create(name).subscribe({
      next: (c) => {
        this.categories = [...this.categories, c].sort((a, b) => a.name.localeCompare(b.name));
        this.form.controls.categoryId.setValue(c.id);
        this.snack.open('Categoria criada', 'OK', { duration: 1500 });
      },
      error: (err) => this.snack.open(err?.error?.message ?? 'Falha ao criar categoria', 'Fechar', { duration: 2500 })
    });
  }

  onSubmit(): void {
    if (this.form.invalid || this.loading) return;
    this.loading = true;

    const raw = this.form.getRawValue();
    this.videoService
      .create({
        url: raw.url,
        title: raw.title || null,
        categoryId: raw.categoryId,
        note: raw.note || null
      })
      .subscribe({
        next: () => {
          this.loading = false;
          this.snack.open('Vídeo salvo!', 'OK', { duration: 1500 });
          this.form.controls.url.setValue('');
          this.form.controls.title.setValue('');
          this.form.controls.note.setValue('');
        },
        error: (err) => {
          this.loading = false;
          this.snack.open(err?.error?.message ?? 'Falha ao salvar vídeo', 'Fechar', { duration: 3000 });
        }
      });
  }
}
