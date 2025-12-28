import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface YoutubeVideoItem {
  videoId: string;
  title: string;
  thumbnailUrl: string;
}

export interface YoutubeSearchResponse {
  items: YoutubeVideoItem[];
}

@Injectable({ providedIn: 'root' })
export class YoutubeService {
  constructor(private readonly http: HttpClient) {}

  search(q: string, order?: 'relevance' | 'views'): Observable<YoutubeSearchResponse> {
    let params = new HttpParams().set('q', q);
    if (order) params = params.set('order', order);
    return this.http.get<YoutubeSearchResponse>(`${environment.apiBaseUrl}/youtube/search`, { params });
  }
}
