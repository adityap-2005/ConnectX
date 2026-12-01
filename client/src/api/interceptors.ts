import type { SessionRequest } from "./axios";
import { api, isUnauthorized } from "./axios";
import { refreshAccessToken } from "./refresh";
import { useAuthStore } from "../stores/auth.store";

api.interceptors.response.use(undefined, async (error) => {
    const request = error.config as SessionRequest | undefined;
    const state = useAuthStore.getState();
    const authorization = request?.headers.get("Authorization");

    if (
        !request || !isUnauthorized(error) || request.retried ||
        /(?:^|\/)auth(?:\/|[?#]|$)/.test(request.url ?? "") ||
        !authorization || !state.isAuthenticated || state.isLoggingOut ||
        request.sessionVersion !== state.sessionVersion
    ) {
        throw error;
    }

    request.retried = true;
    try {
        if (authorization === `Bearer ${state.accessToken}`) await refreshAccessToken();
    } catch (refreshError) {
        const current = useAuthStore.getState();
        if (isUnauthorized(refreshError) && current.sessionVersion === state.sessionVersion) {
            current.clearAuth();
        }
        throw refreshError;
    }

    if (useAuthStore.getState().sessionVersion !== state.sessionVersion) throw error;
    return api(request);
});
