import type { InfiniteData, QueryClient } from "@tanstack/react-query";
import type { ChatConversation, ChatMessage, ChatMessagePreview, ConversationSummary, MessagePage } from "../types/chat.types";

export const conversationKeys = {
    all: ["conversations"] as const,
    list: ["conversations", "list"] as const,
    detail: (id: string) => ["conversations", "detail", id] as const,
    messages: (id: string) => ["conversations", "messages", id] as const,
};

export type MessageHistory = InfiniteData<MessagePage, string | null>;

export function compareMessages(a: ChatMessagePreview, b: ChatMessagePreview) {
    return Date.parse(a.createdAt) - Date.parse(b.createdAt) || (a.id < b.id ? -1 : Number(a.id !== b.id));
}

function activity(conversation: ConversationSummary) {
    return Math.max(Date.parse(conversation.updatedAt), Date.parse(conversation.messages[0]?.createdAt ?? conversation.updatedAt));
}

export function sortConversations(conversations: ConversationSummary[]) {
    return [...conversations].sort((a, b) => activity(b) - activity(a));
}

export function keepLatestPreviews(previous: ConversationSummary[] | undefined, incoming: ConversationSummary[]) {
    if (!previous) return sortConversations(incoming);
    const previousById = new Map(previous.map((item) => [item.id, item]));
    return sortConversations(incoming.map((item) => {
        const latest = previousById.get(item.id)?.messages[0];
        return latest && (!item.messages[0] || compareMessages(latest, item.messages[0]) > 0)
            ? { ...item, messages: [latest] }
            : item;
    }));
}

export function mergeMessageHistory(previous: MessageHistory | undefined, incoming: MessageHistory) {
    const head = incoming.pages[0];
    const latest = head?.messages.at(-1);
    if (!head || !previous) return incoming;

    // A message can arrive while a history request is still returning an older snapshot.
    const seen = new Set(incoming.pages.flatMap((page) => page.messages.map(({ id }) => id)));
    const newer = previous.pages[0]?.messages.filter((message) =>
        !seen.has(message.id) && (!latest || compareMessages(message, latest) > 0)
    );
    return newer?.length
        ? { ...incoming, pages: [{ ...head, messages: [...head.messages, ...newer].sort(compareMessages) }, ...incoming.pages.slice(1)] }
        : incoming;
}

export function cacheConversation(client: QueryClient, conversation: ChatConversation) {
    client.setQueryData<ChatConversation>(conversationKeys.detail(conversation.id), (current) => current ?? conversation);
    void client.invalidateQueries({ queryKey: conversationKeys.detail(conversation.id), refetchType: "none" });
    client.setQueryData<ConversationSummary[]>(conversationKeys.list, (current) => {
        if (current?.some(({ id }) => id === conversation.id)) return current;
        return sortConversations([{ ...conversation, messages: [] }, ...(current ?? [])]);
    });
    void client.invalidateQueries({ queryKey: conversationKeys.list });
}

export function cacheMessage(client: QueryClient, message: ChatMessage) {
    const key = conversationKeys.messages(message.conversationId);
    client.setQueryData<MessageHistory>(key, (current) => {
        const head = current?.pages[0];
        if (!current || !head || current.pages.some(({ messages }) => messages.some(({ id }) => id === message.id))) {
            return current;
        }
        return {
            ...current,
            pages: [{ ...head, messages: [...head.messages, message].sort(compareMessages) }, ...current.pages.slice(1)],
        };
    });
    if (!client.getQueryData(key)) {
        void client.cancelQueries({ queryKey: key }).then(() => client.invalidateQueries({ queryKey: key }));
    }

    const list = client.getQueryData<ConversationSummary[]>(conversationKeys.list);
    if (!list?.some(({ id }) => id === message.conversationId)) {
        void client.invalidateQueries({ queryKey: conversationKeys.list });
        return;
    }
    client.setQueryData<ConversationSummary[]>(conversationKeys.list, (current) =>
        current && sortConversations(current.map((item) => {
            const latest = item.messages[0];
            if (item.id !== message.conversationId || (latest && compareMessages(latest, message) >= 0)) return item;
            return { ...item, messages: [message] };
        }))
    );
}
