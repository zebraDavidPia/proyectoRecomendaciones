import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '@env/environment';
import { Review, ReviewCreate } from '../models/review.model';

@Injectable({ providedIn: 'root' })
export class ReviewService {
    private readonly apiUrl = `${environment.apiUrl}/reviews`;

    constructor(private readonly http: HttpClient) { }

    getReviews(tmdbId: number, type = 'movie'): Observable<Review[]> {
        const params = new HttpParams().set('tmdb_id', tmdbId).set('type', type);
        return this.http.get<Review[]>(`${this.apiUrl}/`, { params });
    }

    getMyReviews(): Observable<Review[]> {
        return this.http.get<Review[]>(`${this.apiUrl}/mine/`);
    }

    createReview(review: ReviewCreate): Observable<Review> {
        return this.http.post<Review>(`${this.apiUrl}/`, review);
    }

    updateReview(id: number, data: Partial<ReviewCreate>): Observable<Review> {
        return this.http.patch<Review>(`${this.apiUrl}/${id}/`, data);
    }

    deleteReview(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}/`);
    }
}
