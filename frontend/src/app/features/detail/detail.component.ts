import { Component, inject, OnInit, signal, computed, HostListener } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { MovieCardComponent } from '../../shared/components/movie-card/movie-card.component';
import { StarRatingComponent } from '../../shared/components/star-rating/star-rating.component';
import { MovieService } from '../../core/services/movie.service';
import { ReviewService } from '../../core/services/review.service';
import { PlaylistService } from '../../core/services/playlist.service';
import { AuthService } from '../../core/services/auth.service';
import { MovieDetail, Movie, Video } from '../../core/models/movie.model';
import { Review } from '../../core/models/review.model';
import { Playlist } from '../../core/models/playlist.model';

@Component({
    selector: 'app-detail',
    standalone: true,
    imports: [MovieCardComponent, StarRatingComponent, FormsModule, DatePipe, DecimalPipe],
    templateUrl: './detail.component.html',
    styleUrl: './detail.component.scss',
})
export class DetailComponent implements OnInit {
    protected readonly movieService = inject(MovieService);
    private readonly reviewService = inject(ReviewService);
    private readonly playlistService = inject(PlaylistService);
    protected readonly auth = inject(AuthService);
    private readonly route = inject(ActivatedRoute);
    private readonly sanitizer = inject(DomSanitizer);

    readonly movie = signal<MovieDetail | null>(null);
    readonly similar = signal<Movie[]>([]);
    readonly recommendations = signal<Movie[]>([]);
    readonly reviews = signal<Review[]>([]);
    readonly playlists = signal<Playlist[]>([]);
    readonly trailerUrl = signal<SafeResourceUrl | null>(null);
    readonly mediaType = signal<string>('movie');
    readonly showTrailerModal = signal(false);

    newReviewRating = 0;
    newReviewComment = '';
    showPlaylistSelector = false;

    @HostListener('document:keydown.escape')
    closeTrailerModal(): void {
        this.showTrailerModal.set(false);
    }

    openTrailerModal(): void {
        this.showTrailerModal.set(true);
    }

    displayTitle(): string {
        const m = this.movie();
        return m?.title || m?.name || '';
    }

    getYear(): string {
        const m = this.movie();
        const d = m?.release_date || m?.first_air_date || '';
        return d ? d.substring(0, 4) : '';
    }

    ngOnInit(): void {
        this.route.paramMap.subscribe((params) => {
            const id = Number(params.get('id'));
            const type = this.route.snapshot.data['type'] || 'movie';
            this.mediaType.set(type);
            this.loadDetail(id, type);
        });
    }

    private loadDetail(id: number, type: string): void {
        this.movieService.getDetail(id, type).subscribe({
            next: (detail) => {
                this.movie.set(detail);
                this.extractTrailer(detail);

                // Fallback: if no videos in detail response, fetch them separately
                if (!detail.videos?.results?.length) {
                    this.movieService.getVideos(id, type).subscribe({
                        next: (res) => this.extractTrailer({ ...detail, videos: res }),
                    });
                }
            },
        });

        this.movieService.getSimilar(id, type).subscribe({
            next: (res) => this.similar.set(res.results.slice(0, 10)),
        });

        this.movieService.getRecommendations(id, type).subscribe({
            next: (res) => this.recommendations.set(res.results.slice(0, 10)),
        });

        this.reviewService.getReviews(id, type).subscribe({
            next: (reviews) => this.reviews.set(reviews),
        });

        if (this.auth.isLoggedIn()) {
            this.playlistService.loadPlaylists().subscribe({
                next: (playlists) => this.playlists.set(playlists),
            });
        }
    }

    private extractTrailer(detail: MovieDetail): void {
        const videos = detail.videos?.results ?? [];
        // Try: Trailer → Teaser → any YouTube video
        const trailer =
            videos.find((v: Video) => v.site === 'YouTube' && v.type === 'Trailer') ||
            videos.find((v: Video) => v.site === 'YouTube' && v.type === 'Teaser') ||
            videos.find((v: Video) => v.site === 'YouTube');
        if (trailer) {
            const url = `https://www.youtube.com/embed/${trailer.key}?rel=0`;
            this.trailerUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(url));
        }
    }

    submitReview(): void {
        const m = this.movie();
        if (!m) return;

        this.reviewService.createReview({
            tmdb_id: m.id,
            media_type: this.mediaType(),
            title: this.displayTitle(),
            rating: this.newReviewRating,
            comment: this.newReviewComment,
        }).subscribe({
            next: (review) => {
                this.reviews.update(list => [review, ...list]);
                this.newReviewRating = 0;
                this.newReviewComment = '';
            },
        });
    }

    deleteReview(id: number): void {
        this.reviewService.deleteReview(id).subscribe({
            next: () => this.reviews.update(list => list.filter(r => r.id !== id)),
        });
    }

    addToPlaylist(playlistId: number): void {
        const m = this.movie();
        if (!m) return;

        this.playlistService.addItem(playlistId, {
            tmdb_id: m.id,
            media_type: this.mediaType(),
            title: this.displayTitle(),
            poster_path: m.poster_path || '',
        }).subscribe({
            next: () => {
                this.showPlaylistSelector = false;
            },
        });
    }
}
