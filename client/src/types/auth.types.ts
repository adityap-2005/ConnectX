export interface User {
    id: string;
    name: string;
    email: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface RegisterInput {
    name: string;
    email: string;
    password: string;
}

export interface LoginData {
    user: User;
    accessToken: string;
}

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}