import type { QueryClient } from "@tanstack/react-query";
import { io } from "socket.io-client";
import type { Socket } from "socket.io-client";
import { create } from "zustand";
import { isUnauthorized } from "../api/axios";
import { refreshAccessToken } from "../api/refresh";
import { cacheConversation, cacheMessage, conversationKeys } from "../services/conversationCache";
import { useAuthStore } from "../stores/auth.store";
import type { ChatConversation, ChatMessage } from "../types/chat.types";

type Status = "disconnected" | "connecting" | "reconnecting" | "ready";
type SendPayload = { conversationId: string; content: string };
type Acknowledgement = { success: boolean; message: string; data?: { messageId: string } };

interface ServerEvents {
    "socket:ready": () => void;
    "message:new": (message: ChatMessage) => void;
    "conversation:new": (conversation: ChatConversation) => void;
}

interface ClientEvents {
    "message:send": (payload: SendPayload, acknowledge: (response: Acknowledgement) => void) => void;
}

const useConnection = create<{ status: Status }>(() => ({ status: "disconnected" }));
const setStatus = (status: Status) => useConnection.setState({ status });
export const useSocketStatus = () => useConnection((state) => state.status);

let socket: Socket<ServerEvents, ClientEvents> | undefined;
let reconnect: (() => void) | undefined;
const apiUrl = import.meta.env.VITE_API_URL ||
    (import.meta.env.PROD ? "/api" : "http://localhost:5000/api");

export function retrySocketConnection() {
    reconnect?.();
}

export async function sendChatMessage(payload: SendPayload) {
    if (!socket?.connected || useConnection.getState().status !== "ready") {
        throw new Error("Live connection is unavailable. Your draft is still here.");
    }

    let ack: Acknowledgement;
    try {
        ack = await socket.timeout(10_000).emitWithAck("message:send", payload);
    } catch {
        throw new Error("Couldn’t confirm the send. Check the conversation before sending again.");
    }
    if (!ack.success || !ack.data) throw new Error(ack.message || "Couldn’t send the message.");
    return ack.data.messageId;
}

export function startChatConnection(client: QueryClient) {
    const connection: Socket<ServerEvents, ClientEvents> = io(new URL(apiUrl, window.location.origin).origin, {
        autoConnect: false,
        withCredentials: true,
        reconnectionAttempts: 4,
        timeout: 7_000,
        auth: (callback) => callback({ token: useAuthStore.getState().accessToken }),
    });
    socket = connection;
    let session: number | undefined;
    let readyTimer: ReturnType<typeof setTimeout> | undefined;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    let handshakeRetries = 0;
    let authRecoveryUsed = false;

    function clearTimers() {
        clearTimeout(readyTimer);
        clearTimeout(retryTimer);
    }

    function activeSession() {
        const auth = useAuthStore.getState();
        return auth.isAuthenticated && !auth.isLoggingOut && Boolean(auth.accessToken) &&
            auth.sessionVersion === session;
    }

    function startAttempt(status: Status) {
        if (!activeSession()) return;
        setStatus(status);
        connection.connect();
        clearTimeout(readyTimer);
        readyTimer = setTimeout(() => {
            if (useConnection.getState().status !== "ready") retryHandshake();
        }, 10_000);
    }

    function retryHandshake() {
        clearTimers();
        connection.disconnect();
        if (!activeSession() || handshakeRetries >= 3) {
            setStatus("disconnected");
            return;
        }
        const delay = 1_000 * 2 ** handshakeRetries++;
        setStatus("reconnecting");
        retryTimer = setTimeout(() => startAttempt("reconnecting"), delay);
    }

    function onReady() {
        if (!activeSession()) return;
        clearTimers();
        handshakeRetries = 0;
        authRecoveryUsed = false;
        setStatus("ready");
        void client.invalidateQueries({ queryKey: conversationKeys.all });
    }

    async function onConnectionError(error: Error) {
        if (!activeSession()) return;
        if (connection.active) {
            // The transport manager already owns the retry schedule.
            clearTimeout(readyTimer);
            setStatus("reconnecting");
            return;
        }

        const isAuthError = ["INVALID_OR_EXPIRED_TOKEN", "INVALID_TOKEN", "AUTHENTICATION REQUIRED"].includes(error.message);
        if (!isAuthError) {
            retryHandshake();
            return;
        }
        clearTimers();
        if (authRecoveryUsed) {
            setStatus("disconnected");
            return;
        }

        authRecoveryUsed = true;
        const previousSession = session;
        setStatus("reconnecting");
        try {
            await refreshAccessToken();
            if (session === previousSession && activeSession()) startAttempt("reconnecting");
        } catch (refreshError) {
            if (session !== previousSession || !activeSession()) return;
            if (isUnauthorized(refreshError)) useAuthStore.getState().clearAuth();
            else setStatus("disconnected");
        }
    }

    function onDisconnect(reason: string) {
        clearTimeout(readyTimer);
        if (!activeSession() || reason === "io client disconnect") return;
        if (connection.active) setStatus("reconnecting");
        else retryHandshake();
    }

    connection.on("socket:ready", onReady);
    connection.on("message:new", (message) => {
        if (activeSession()) cacheMessage(client, message);
    });
    connection.on("conversation:new", (conversation) => {
        if (activeSession()) cacheConversation(client, conversation);
    });
    connection.on("connect_error", (error) => void onConnectionError(error));
    connection.on("disconnect", onDisconnect);
    connection.io.on("reconnect", () => startAttempt("reconnecting"));
    connection.io.on("reconnect_failed", () => setStatus("disconnected"));

    function syncAuth() {
        const { isAuthenticated, isLoggingOut, accessToken, sessionVersion } = useAuthStore.getState();
        if (!isAuthenticated || isLoggingOut || !accessToken) {
            session = undefined;
            clearTimers();
            connection.disconnect();
            setStatus("disconnected");
        } else if (session !== sessionVersion) {
            clearTimers();
            connection.disconnect();
            session = sessionVersion;
            handshakeRetries = 0;
            authRecoveryUsed = false;
            startAttempt("connecting");
        }
    }

    reconnect = () => {
        if (!activeSession() || useConnection.getState().status !== "disconnected") return;
        handshakeRetries = 0;
        authRecoveryUsed = false;
        startAttempt("connecting");
    };

    const unsubscribe = useAuthStore.subscribe(syncAuth);
    syncAuth();

    return () => {
        unsubscribe();
        clearTimers();
        connection.removeAllListeners();
        connection.io.removeAllListeners();
        connection.disconnect();
        socket = undefined;
        reconnect = undefined;
        setStatus("disconnected");
    };
}
