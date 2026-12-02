import { api } from "../api/axios";
import type { ApiResponse } from "../types/auth.types";
import type { UserProfile, UserSearchResult } from "../types/user.types";

export const userService = {
    async getProfile(signal?: AbortSignal) {
        const { data } = await api.get<ApiResponse<UserProfile>>("/users/me", { signal });
        return data.data;
    },
    async updateProfile(name: string) {
        const { data } = await api.patch<ApiResponse<UserProfile>>("/users/me", { name });
        return data.data;
    },
    async searchUsers(term: string, signal?: AbortSignal): Promise<UserSearchResult[]> {
        const { data } = await api.get<ApiResponse<UserSearchResult[]>>("/users/search", {
            params: { q: term },
            signal,
        });
        return data.data;
    },
};
