export interface Playlist {
    id: number;
    user: number;
    username: string;
    name: string;
    description: string;
    playlist_type: 'custom' | 'top10' | 'watchlist';
    is_public: boolean;
    items: PlaylistItem[];
    item_count: number;
    created_at: string;
    updated_at: string;
}

export interface PlaylistItem {
    id: number;
    tmdb_id: number;
    media_type: string;
    title: string;
    poster_path: string;
    position: number;
    added_at: string;
}

export interface PlaylistCreate {
    name: string;
    description?: string;
    playlist_type: string;
    is_public: boolean;
}

export interface PlaylistItemAdd {
    tmdb_id: number;
    media_type: string;
    title: string;
    poster_path: string;
}
