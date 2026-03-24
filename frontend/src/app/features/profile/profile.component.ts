import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { ReviewService } from '../../core/services/review.service';
import { StarRatingComponent } from '../../shared/components/star-rating/star-rating.component';
import { Review } from '../../core/models/review.model';

@Component({
    selector: 'app-profile',
    standalone: true,
    imports: [FormsModule, DatePipe, StarRatingComponent],
    templateUrl: './profile.component.html',
    styleUrl: './profile.component.scss',
})
export class ProfileComponent implements OnInit {
    readonly auth = inject(AuthService);
    private readonly reviewService = inject(ReviewService);

    readonly myReviews = signal<Review[]>([]);
    readonly saved = signal(false);
    bio = '';

    ngOnInit(): void {
        this.bio = this.auth.currentUser()?.bio || '';
        this.reviewService.getMyReviews().subscribe({
            next: (reviews) => this.myReviews.set(reviews),
        });
    }

    saveProfile(): void {
        this.auth.updateProfile({ bio: this.bio } as any).subscribe({
            next: () => {
                this.saved.set(true);
                setTimeout(() => this.saved.set(false), 3000);
            },
        });
    }
}
