import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import axios from "axios";
import { conversationService } from "../services/conversation.service";
import { conversationKeys, keepLatestPreviews, mergeMessageHistory } from "../services/conversationCache";
import type { MessageHistory } from "../services/conversationCache";
import type { ConversationSummary } from "../types/chat.types";
import { useSocketStatus } from "../sockets/chatSocket";

function retry(failures: number, error: Error) {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    return failures < 1 && (status === undefined || status >= 500);
}

export function useConversations() {
    const status = useSocketStatus();
    return useQuery({
        queryKey: conversationKeys.list,
        queryFn: ({ signal }) => conversationService.list(signal),
        structuralSharing: (oldData, newData) =>
            keepLatestPreviews(oldData as ConversationSummary[] | undefined, newData as ConversationSummary[]),
        refetchInterval: status === "ready" ? 30_000 : 10_000,
        networkMode: "always",
        retry,
    });
}

export function useConversation(id: string) {
    return useQuery({
        queryKey: conversationKeys.detail(id),
        queryFn: ({ signal }) => conversationService.get(id, signal),
        staleTime: 30_000,
        networkMode: "always",
        retry,
    });
}

export function useMessageHistory(id: string) {
    const status = useSocketStatus();
    return useInfiniteQuery({
        queryKey: conversationKeys.messages(id),
        queryFn: ({ pageParam, signal }) => conversationService.messages(id, pageParam, signal),
        initialPageParam: null as string | null,
        getNextPageParam: (lastPage) => lastPage.pagination.nextCursor ?? undefined,
        structuralSharing: (oldData, newData) => mergeMessageHistory(oldData as MessageHistory | undefined, newData as MessageHistory),
        refetchInterval: (query) => query.state.fetchStatus === "fetching" ? false : status === "ready" ? 30_000 : 10_000,
        networkMode: "always",
        retry,
    });
}
