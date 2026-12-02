export interface Participant {
    id: string;
    name: string;
    lastSeenAt?: string | null;
}

export interface ChatMessagePreview {
    id: string;
    senderId: string;
    content: string;
    createdAt: string;
}

export interface ChatMessage extends ChatMessagePreview {
    conversationId: string;
    sender: Pick<Participant, "id" | "name">;
}

export interface ChatConversation {
    id: string;
    createdAt: string;
    updatedAt: string;
    participants: { userId: string; user: Participant }[];
}

export interface ConversationSummary extends ChatConversation {
    messages: ChatMessagePreview[];
}

export interface MessagePage {
    messages: ChatMessage[];
    pagination: { hasMore: boolean; nextCursor: string | null };
}
