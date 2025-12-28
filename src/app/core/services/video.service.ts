import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface Video {
  id: string;
  title: string;
  url: string;
  videoId: string;
  thumbnailUrl: string;
  note?: string | null;
  categoryId: string;
  categoryName: string;
  createdAt: string;
}

export interface CreateVideoPayload {
  title?: string | null;
  url: string;
  categoryId: string;
  note?: string | null;
}

@Injectable({ providedIn: 'root' })
export class VideoService {
  constructor(private readonly http: HttpClient) {}

  list(filters?: { categoryId?: string | null; q?: string | null }): Observable<Video[]> {
    let params = new HttpParams();
    if (filters?.categoryId) params = params.set('categoryId', filters.categoryId);
    if (filters?.q) params = params.set('q', filters.q);
    return this.http.get<Video[]>(`${environment.apiBaseUrl}/videos`, { params });
  }

  create(payload: CreateVideoPayload): Observable<Video> {
    return this.http.post<Video>(`${environment.apiBaseUrl}/videos`, payload);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${environment.apiBaseUrl}/videos/${id}`);
  }
}
