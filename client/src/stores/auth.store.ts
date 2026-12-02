import { create } from "zustand";
import type { User } from "../types/auth.types";

interface AuthState {
    user: User | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    isInitializing: boolean;
    initializationFailed: boolean;
    isLoggingOut: boolean;
    sessionVersion: number;

    setAuth: (user: User, accessToken: string) => void;
    setAccessToken: (accessToken: string) => void;
    updateUser: (user: User) => void;
    setInitialization: (isInitializing: boolean, failed?: boolean) => void;
    setLoggingOut: (isLoggingOut: boolean) => void;
    clearAuth: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    accessToken: null,
    isAuthenticated: false,
    isInitializing: true,
    initializationFailed: false,
    isLoggingOut: false,
    sessionVersion: 0,

    setAuth: (user, accessToken) => set((state) => ({
        user, accessToken, isAuthenticated: true, sessionVersion: state.sessionVersion + 1
    })),
    setAccessToken: (accessToken) => set({ accessToken }),
    updateUser: (user) => set((state) => state.user?.id === user.id ? { user } : state),
    setInitialization: (isInitializing, initializationFailed = false) =>
        set({ isInitializing, initializationFailed }),
    setLoggingOut: (isLoggingOut) => set({ isLoggingOut }),
    clearAuth: () => set((state) => ({
        user: null, accessToken: null, isAuthenticated: false,
        sessionVersion: state.sessionVersion + 1
    })),
}));
