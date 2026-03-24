import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '@env/environment';
import { Playlist, PlaylistCreate, PlaylistItemAdd } from '../models/playlist.model';

@Injectable({ providedIn: 'root' })
export class PlaylistService {
    private readonly apiUrl = `${environment.apiUrl}/playlists`;

    private readonly _playlists = signal<Playlist[]>([]);
    readonly playlists = this._playlists.asReadonly();

    constructor(private readonly http: HttpClient) { }

    loadPlaylists(): Observable<Playlist[]> {
        return this.http.get<Playlist[]>(`${this.apiUrl}/`).pipe(
            tap((playlists) => this._playlists.set(playlists)),
        );
    }

    getPlaylist(id: number): Observable<Playlist> {
        return this.http.get<Playlist>(`${this.apiUrl}/${id}/`);
    }

    createPlaylist(data: PlaylistCreate): Observable<Playlist> {
        return this.http.post<Playlist>(`${this.apiUrl}/`, data).pipe(
            tap(() => this.loadPlaylists().subscribe()),
        );
    }

    updatePlaylist(id: number, data: Partial<PlaylistCreate>): Observable<Playlist> {
        return this.http.patch<Playlist>(`${this.apiUrl}/${id}/`, data);
    }

    deletePlaylist(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}/`).pipe(
            tap(() => this._playlists.update(list => list.filter(p => p.id !== id))),
        );
    }

    addItem(playlistId: number, item: PlaylistItemAdd): Observable<any> {
        return this.http.post(`${this.apiUrl}/${playlistId}/items/`, item);
    }

    removeItem(playlistId: number, itemId: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${playlistId}/items/${itemId}/`);
    }

    getPublicPlaylists(): Observable<Playlist[]> {
        return this.http.get<Playlist[]>(`${this.apiUrl}/public/`);
    }
}
