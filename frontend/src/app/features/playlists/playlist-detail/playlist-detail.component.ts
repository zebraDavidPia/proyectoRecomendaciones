import { Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PlaylistService } from '../../../core/services/playlist.service';
import { MovieService } from '../../../core/services/movie.service';
import { Playlist } from '../../../core/models/playlist.model';

@Component({
    selector: 'app-playlist-detail',
    standalone: true,
    imports: [RouterLink],
    templateUrl: './playlist-detail.component.html',
    styleUrl: './playlist-detail.component.scss',
})
export class PlaylistDetailComponent implements OnInit {
    private readonly playlistService = inject(PlaylistService);
    protected readonly movieService = inject(MovieService);
    private readonly route = inject(ActivatedRoute);

    readonly playlist = signal<Playlist | null>(null);
    private playlistId = 0;

    ngOnInit(): void {
        this.route.paramMap.subscribe((params) => {
            this.playlistId = Number(params.get('id'));
            this.loadPlaylist();
        });
    }

    removeItem(itemId: number): void {
        this.playlistService.removeItem(this.playlistId, itemId).subscribe({
            next: () => {
                this.playlist.update(p => {
                    if (!p) return p;
                    return { ...p, items: p.items.filter(i => i.id !== itemId) };
                });
            },
        });
    }

    private loadPlaylist(): void {
        this.playlistService.getPlaylist(this.playlistId).subscribe({
            next: (data) => this.playlist.set(data),
        });
    }
}
