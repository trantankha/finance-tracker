export interface User {
    id: string;
    email: string;
    full_name?: string;
    is_active: boolean;
    created_at: string;
}

export interface AuthResponse {
    access_token: string;
    token_type: string;
}

export interface LoginCredentials {
    username: string; // OAuth2 expects 'username', which is email in our case
    password: string;
}

export interface RegisterCredentials {
    email: string;
    password: string;
    full_name?: string;
}
