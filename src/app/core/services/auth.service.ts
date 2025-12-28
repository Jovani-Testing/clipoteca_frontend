import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, tap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TokenStorageService } from './token-storage.service';

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly tokenSig = signal<string | null>(this.storage.getToken());

  readonly token = computed(() => this.tokenSig());
  readonly isLoggedIn = computed(() => !!this.tokenSig());

  constructor(private readonly http: HttpClient, private readonly storage: TokenStorageService) {}

  register(payload: RegisterPayload): Observable<void> {
    return this.http.post<void>(`${environment.apiBaseUrl}/auth/register`, payload);
  }

  login(payload: LoginPayload): Observable<void> {
    return this.http
      .post<AuthResponse>(`${environment.apiBaseUrl}/auth/login`, payload)
      .pipe(
        tap((res) => {
          this.storage.setToken(res.token);
          this.tokenSig.set(res.token);
        }),
        map(() => void 0)
      );
  }

  logout(): void {
    this.storage.clear();
    this.tokenSig.set(null);
  }
}
