import { Injectable, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '@env/environment';
import { User, AuthTokens, LoginRequest, RegisterRequest } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
    private readonly apiUrl = `${environment.apiUrl}/auth`;

    // Signals for reactive state
    private readonly _currentUser = signal<User | null>(null);
    private readonly _isLoading = signal(false);

    readonly currentUser = this._currentUser.asReadonly();
    readonly isLoading = this._isLoading.asReadonly();
    readonly isLoggedIn = computed(() => this._currentUser() !== null);

    constructor(
        private readonly http: HttpClient,
        private readonly router: Router,
    ) {
        this.loadUserFromStorage();
    }

    isAuthenticated(): boolean {
        return !!localStorage.getItem('access_token');
    }

    login(credentials: LoginRequest): Observable<AuthTokens> {
        this._isLoading.set(true);
        return this.http.post<AuthTokens>(`${this.apiUrl}/login/`, credentials).pipe(
            tap({
                next: (tokens) => {
                    this.storeTokens(tokens);
                    this.loadProfile();
                    this._isLoading.set(false);
                },
                error: () => this._isLoading.set(false),
            }),
        );
    }

    register(data: RegisterRequest): Observable<User> {
        this._isLoading.set(true);
        return this.http.post<User>(`${this.apiUrl}/register/`, data).pipe(
            tap({ complete: () => this._isLoading.set(false), error: () => this._isLoading.set(false) }),
        );
    }

    logout(): void {
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        this._currentUser.set(null);
        this.router.navigate(['/']);
    }

    loadProfile(): void {
        if (!this.isAuthenticated()) return;
        this.http.get<User>(`${this.apiUrl}/profile/`).subscribe({
            next: (user) => this._currentUser.set(user),
            error: () => this.logout(),
        });
    }

    updateProfile(data: Partial<User>): Observable<User> {
        return this.http.patch<User>(`${this.apiUrl}/profile/`, data).pipe(
            tap((user) => this._currentUser.set(user)),
        );
    }

    private storeTokens(tokens: AuthTokens): void {
        localStorage.setItem('access_token', tokens.access);
        localStorage.setItem('refresh_token', tokens.refresh);
    }

    private loadUserFromStorage(): void {
        if (this.isAuthenticated()) {
            this.loadProfile();
        }
    }
}
