import { Component, input, output } from '@angular/core';

@Component({
    selector: 'app-star-rating',
    standalone: true,
    templateUrl: './star-rating.component.html',
    styleUrl: './star-rating.component.scss',
})
export class StarRatingComponent {
    readonly value = input(0);
    readonly readonly = input(false);
    readonly showValue = input(true);
    readonly ratingChange = output<number>();

    readonly stars = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    hoveredStar = 0;

    selectRating(star: number): void {
        if (!this.readonly()) {
            this.ratingChange.emit(star);
        }
    }
}
