import { api } from "../api/axios";
import type { ApiResponse } from "../types/auth.types";
import type { ChatConversation, ChatMessage, ConversationSummary, MessagePage } from "../types/chat.types";

const path = (id: string) => `/conversations/${encodeURIComponent(id)}`;

export const conversationService = {
    async list(signal?: AbortSignal) {
        const { data } = await api.get<ApiResponse<ConversationSummary[]>>("/conversations", { signal });
        return data.data;
    },
    async get(id: string, signal?: AbortSignal) {
        const { data } = await api.get<ApiResponse<ChatConversation>>(path(id), { signal });
        return data.data;
    },
    async create(participantId: string) {
        const { data } = await api.post<ApiResponse<ChatConversation>>("/conversations", { participantId });
        return data.data;
    },
    async messages(id: string, cursor: string | null, signal?: AbortSignal): Promise<MessagePage> {
        const { data } = await api.get<ApiResponse<ChatMessage[]> & Pick<MessagePage, "pagination">>(
            `${path(id)}/messages`, { params: { limit: 20, cursor: cursor ?? undefined }, signal }
        );
        return { messages: data.data, pagination: data.pagination };
    },
};
