import { authApi } from "./axios";
import { useAuthStore } from "../stores/auth.store";
import type { ApiResponse } from "../types/auth.types";

let refreshPromise: Promise<string> | null = null;

export function refreshAccessToken(): Promise<string> {
    const { sessionVersion, isLoggingOut } = useAuthStore.getState();
    if (isLoggingOut) return Promise.reject(new Error("Sign-out in progress"));

    refreshPromise ??= authApi
        .post<ApiResponse<{ accessToken: string }>>("/auth/refresh", {})
        .then(({ data }) => {
            const state = useAuthStore.getState();
            if (state.sessionVersion !== sessionVersion) {
                throw new Error("Session changed during refresh");
            }

            const { accessToken } = data.data;
            state.setAccessToken(accessToken);
            return accessToken;
        })
        .finally(() => {
            refreshPromise = null;
        });

    return refreshPromise;
}

export async function waitForRefresh() {
    // Let the browser process the rotated cookie before logout sends its request.
    await refreshPromise?.catch(() => undefined);
}
