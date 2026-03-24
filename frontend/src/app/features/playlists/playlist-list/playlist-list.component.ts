import { Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PlaylistService } from '../../../core/services/playlist.service';
import { Playlist } from '../../../core/models/playlist.model';

@Component({
    selector: 'app-playlist-list',
    standalone: true,
    imports: [FormsModule, RouterLink],
    templateUrl: './playlist-list.component.html',
    styleUrl: './playlist-list.component.scss',
})
export class PlaylistListComponent implements OnInit {
    private readonly playlistService = inject(PlaylistService);

    readonly playlists = signal<Playlist[]>([]);
    showCreate = false;
    newName = '';
    newDescription = '';
    newType = 'custom';
    newPublic = false;

    ngOnInit(): void {
        this.playlistService.loadPlaylists().subscribe({
            next: (data) => this.playlists.set(data),
        });
    }

    createPlaylist(): void {
        this.playlistService.createPlaylist({
            name: this.newName,
            description: this.newDescription,
            playlist_type: this.newType,
            is_public: this.newPublic,
        }).subscribe({
            next: (playlist) => {
                this.playlists.update(list => [playlist, ...list]);
                this.showCreate = false;
                this.newName = '';
                this.newDescription = '';
            },
        });
    }

    deletePlaylist(event: Event, id: number): void {
        event.preventDefault();
        event.stopPropagation();
        this.playlistService.deletePlaylist(id).subscribe({
            next: () => this.playlists.update(list => list.filter(p => p.id !== id)),
        });
    }

    getTypeLabel(type: string): string {
        const labels: Record<string, string> = {
            custom: '📋 Personalizada',
            top10: '🏆 Top 10',
            watchlist: '👀 Por ver',
        };
        return labels[type] || type;
    }
}
