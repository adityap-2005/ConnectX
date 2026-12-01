import axios, { CanceledError } from "axios";
import type { InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "../stores/auth.store";

const config = {
    baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
    withCredentials: true,
    timeout: 10000,
};

export const api = axios.create(config);
export const authApi = axios.create(config);
export const isUnauthorized = (error: unknown) =>
    axios.isAxiosError(error) && error.response?.status === 401;

export interface SessionRequest extends InternalAxiosRequestConfig {
    sessionVersion?: number;
    retried?: boolean;
}

api.interceptors.request.use((request: SessionRequest) => {
    const { sessionVersion, isLoggingOut } = useAuthStore.getState();
    if (isLoggingOut || (request.retried && request.sessionVersion !== sessionVersion)) {
        throw new CanceledError("Session changed before request");
    }
    request.sessionVersion = sessionVersion;
    const { accessToken } = useAuthStore.getState();
    if (accessToken) request.headers.set("Authorization", `Bearer ${accessToken}`);
    return request;
});
