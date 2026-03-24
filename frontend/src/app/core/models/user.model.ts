export interface User {
    id: number;
    username: string;
    email: string;
    avatar: string;
    bio: string;
    favorite_genres: number[];
    created_at: string;
}

export interface AuthTokens {
    access: string;
    refresh: string;
}

export interface LoginRequest {
    username: string;
    password: string;
}

export interface RegisterRequest {
    username: string;
    email: string;
    password: string;
    password_confirm: string;
}
