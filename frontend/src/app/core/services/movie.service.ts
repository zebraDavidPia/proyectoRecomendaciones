import { Injectable, signal } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '@env/environment';
import { Movie, MovieDetail, Genre, PaginatedResponse, Video } from '../models/movie.model';

@Injectable({ providedIn: 'root' })
export class MovieService {
    private readonly apiUrl = `${environment.apiUrl}/movies`;
    readonly imageBaseUrl = environment.tmdbImageBaseUrl;

    // Signals for shared state
    private readonly _genres = signal<Genre[]>([]);
    private readonly _trending = signal<Movie[]>([]);

    readonly genres = this._genres.asReadonly();
    readonly trending = this._trending.asReadonly();

    constructor(private readonly http: HttpClient) { }

    search(query: string, page = 1, type = 'movie'): Observable<PaginatedResponse<Movie>> {
        const params = new HttpParams()
            .set('q', query)
            .set('page', page)
            .set('type', type);
        return this.http.get<PaginatedResponse<Movie>>(`${this.apiUrl}/search/`, { params });
    }

    discover(filters: { genre?: number; year?: number; sort_by?: string; page?: number; type?: string }): Observable<PaginatedResponse<Movie>> {
        let params = new HttpParams();
        if (filters.genre) params = params.set('genre', filters.genre);
        if (filters.year) params = params.set('year', filters.year);
        if (filters.sort_by) params = params.set('sort_by', filters.sort_by);
        if (filters.page) params = params.set('page', filters.page);
        if (filters.type) params = params.set('type', filters.type);
        return this.http.get<PaginatedResponse<Movie>>(`${this.apiUrl}/discover/`, { params });
    }

    getDetail(tmdbId: number, type = 'movie'): Observable<MovieDetail> {
        const params = new HttpParams().set('type', type);
        return this.http.get<MovieDetail>(`${this.apiUrl}/${tmdbId}/`, { params });
    }

    getVideos(tmdbId: number, type = 'movie'): Observable<{ results: Video[] }> {
        const params = new HttpParams().set('type', type);
        return this.http.get<{ results: Video[] }>(`${this.apiUrl}/${tmdbId}/videos/`, { params });
    }

    getSimilar(tmdbId: number, type = 'movie', page = 1): Observable<PaginatedResponse<Movie>> {
        const params = new HttpParams().set('type', type).set('page', page);
        return this.http.get<PaginatedResponse<Movie>>(`${this.apiUrl}/${tmdbId}/similar/`, { params });
    }

    getRecommendations(tmdbId: number, type = 'movie', page = 1): Observable<PaginatedResponse<Movie>> {
        const params = new HttpParams().set('type', type).set('page', page);
        return this.http.get<PaginatedResponse<Movie>>(`${this.apiUrl}/${tmdbId}/recommendations/`, { params });
    }

    loadGenres(type = 'movie'): Observable<{ genres: Genre[] }> {
        const params = new HttpParams().set('type', type);
        return this.http.get<{ genres: Genre[] }>(`${this.apiUrl}/genres/`, { params }).pipe(
            tap((res) => this._genres.set(res.genres)),
        );
    }

    loadTrending(type = 'movie', window = 'week'): Observable<PaginatedResponse<Movie>> {
        const params = new HttpParams().set('type', type).set('window', window);
        return this.http.get<PaginatedResponse<Movie>>(`${this.apiUrl}/trending/`, { params }).pipe(
            tap((res) => this._trending.set(res.results)),
        );
    }

    getPosterUrl(path: string | null, size = 'w342'): string {
        if (!path) return 'assets/no-poster.svg';
        return `${this.imageBaseUrl}/${size}${path}`;
    }

    getBackdropUrl(path: string | null, size = 'w1280'): string {
        if (!path) return '';
        return `${this.imageBaseUrl}/${size}${path}`;
    }
}
