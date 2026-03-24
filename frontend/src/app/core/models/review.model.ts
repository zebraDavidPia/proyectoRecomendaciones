export interface Review {
    id: number;
    user: number;
    username: string;
    tmdb_id: number;
    media_type: string;
    title: string;
    rating: number;
    comment: string;
    created_at: string;
    updated_at: string;
}

export interface ReviewCreate {
    tmdb_id: number;
    media_type: string;
    title: string;
    rating: number;
    comment: string;
}
