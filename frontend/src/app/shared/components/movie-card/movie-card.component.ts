import { Component, inject, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Movie } from '../../../core/models/movie.model';
import { MovieService } from '../../../core/services/movie.service';

@Component({
    selector: 'app-movie-card',
    standalone: true,
    imports: [RouterLink, DecimalPipe],
    templateUrl: './movie-card.component.html',
    styleUrl: './movie-card.component.scss',
})
export class MovieCardComponent {
    readonly movie = input.required<Movie>();
    readonly mediaType = input<string>('movie');
    protected readonly movieService = inject(MovieService);

    getYear(): string {
        const m = this.movie();
        const dateStr = m.release_date || m.first_air_date || '';
        return dateStr ? dateStr.substring(0, 4) : '';
    }
}
