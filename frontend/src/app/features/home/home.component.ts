import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MovieCardComponent } from '../../shared/components/movie-card/movie-card.component';
import { MovieService } from '../../core/services/movie.service';
import { Movie } from '../../core/models/movie.model';

@Component({
    selector: 'app-home',
    standalone: true,
    imports: [MovieCardComponent, RouterLink],
    templateUrl: './home.component.html',
    styleUrl: './home.component.scss',
})
export class HomeComponent implements OnInit {
    private readonly movieService = inject(MovieService);

    readonly trendingMovies = signal<Movie[]>([]);
    readonly topRated = signal<Movie[]>([]);
    readonly activeTab = signal<string>('movie');
    readonly heroBackground = signal<string>('');

    ngOnInit(): void {
        this.loadContent();
        console.log('HomeComponent initialized');
    }

    switchTab(type: string): void {
        this.activeTab.set(type);
        this.loadContent();
    }

    private loadContent(): void {
        const type = this.activeTab();

        this.movieService.loadTrending(type).subscribe({
            next: (res) => {
                this.trendingMovies.set(res.results.slice(0, 10));
                if (res.results.length > 0) {
                    const backdrop = res.results[0].backdrop_path;
                    this.heroBackground.set(
                        backdrop ? `url(${this.movieService.getBackdropUrl(backdrop)})` : ''
                    );
                }
            },
        });

        this.movieService.discover({ sort_by: 'vote_average.desc', type, page: 1 }).subscribe({
            next: (res) => this.topRated.set(res.results.slice(0, 10)),
        });
    }
}
