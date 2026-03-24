import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MovieCardComponent } from '../../shared/components/movie-card/movie-card.component';
import { MovieService } from '../../core/services/movie.service';
import { Movie, Genre } from '../../core/models/movie.model';

@Component({
    selector: 'app-search',
    standalone: true,
    imports: [FormsModule, MovieCardComponent],
    templateUrl: './search.component.html',
    styleUrl: './search.component.scss',
})
export class SearchComponent implements OnInit {
    private readonly movieService = inject(MovieService);

    readonly results = signal<Movie[]>([]);
    readonly genres = signal<Genre[]>([]);
    readonly currentPage = signal(1);
    readonly totalPages = signal(0);
    readonly hasSearched = signal(false);

    searchQuery = '';
    mediaType = 'movie';
    selectedGenre: number | null = null;
    selectedYear: number | null = null;
    sortBy = 'popularity.desc';

    ngOnInit(): void {
        this.movieService.loadGenres(this.mediaType).subscribe({
            next: (res) => this.genres.set(res.genres),
        });
        // Show popular content before user searches anything
        this.discoverByFilters(1);
    }

    performSearch(): void {
        this.currentPage.set(1);
        this.hasSearched.set(true);

        if (!this.searchQuery.trim()) {
            // No title written — search only by active filters
            this.discoverByFilters(1);
            return;
        }

        this.movieService.search(this.searchQuery, 1, this.mediaType).subscribe({
            next: (res) => {
                this.results.set(res.results);
                this.totalPages.set(res.total_pages);
            },
        });
    }

    applyFilters(): void {
        // Reload genres when type changes
        this.movieService.loadGenres(this.mediaType).subscribe({
            next: (res) => this.genres.set(res.genres),
        });

        this.searchQuery = '';
        this.currentPage.set(1);
        this.hasSearched.set(true);
        this.discoverByFilters(1);
    }

    changePage(page: number): void {
        this.currentPage.set(page);

        if (this.searchQuery.trim()) {
            this.movieService.search(this.searchQuery, page, this.mediaType).subscribe({
                next: (res) => {
                    this.results.set(res.results);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                },
            });
        } else {
            this.discoverByFilters(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    private discoverByFilters(page: number): void {
        this.movieService.discover({
            genre: this.selectedGenre ?? undefined,
            year: this.selectedYear ?? undefined,
            sort_by: this.sortBy,
            page,
            type: this.mediaType,
        }).subscribe({
            next: (res) => {
                this.results.set(res.results);
                this.totalPages.set(res.total_pages);
            },
        });
    }
}
