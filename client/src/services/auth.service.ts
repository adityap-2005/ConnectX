import axios from "axios";
import { api, authApi, isUnauthorized } from "../api/axios";
import { refreshAccessToken, waitForRefresh } from "../api/refresh";
import { useAuthStore } from "../stores/auth.store";
import type { ApiResponse, LoginData, LoginInput, RegisterInput, User } from "../types/auth.types";

let initialization: Promise<void> | null = null;

export const authService = {
    async register(input: RegisterInput) {
        const { data } = await authApi.post<ApiResponse<User>>("/auth/register", input);
        return data.data;
    },

    async login(input: LoginInput) {
        const { data } = await authApi.post<ApiResponse<LoginData>>("/auth/login", input);
        return data.data;
    },

    initialize(): Promise<void> {
        if (initialization) return initialization;
        const state = useAuthStore.getState();
        if (!state.isInitializing && !state.initializationFailed) return Promise.resolve();

        state.setInitialization(true);
        initialization = (async () => {
            let profileRequested = false;
            try {
                const accessToken = await refreshAccessToken();
                profileRequested = true;
                const { data } = await api.get<ApiResponse<User>>("/users/me");
                if (useAuthStore.getState().sessionVersion === state.sessionVersion) {
                    state.setAuth(data.data, accessToken);
                }
                state.setInitialization(false);
            } catch (error) {
                if (useAuthStore.getState().sessionVersion !== state.sessionVersion) return;
                state.clearAuth();
                const invalid = isUnauthorized(error) ||
                    (profileRequested && axios.isAxiosError(error) && error.response?.status === 404);
                state.setInitialization(false, !invalid);
            } finally {
                initialization = null;
            }
        })();
        return initialization;
    },

    async logout() {
        const state = useAuthStore.getState();
        if (state.isLoggingOut) return;
        state.setLoggingOut(true);
        state.clearAuth();
        try {
            await waitForRefresh();
            await authApi.post("/auth/logout", {});
        } finally {
            state.setLoggingOut(false);
        }
    }
};
