import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ActiveConversation from "../components/chat/ActiveConversation";
import ConversationSidebar from "../components/chat/ConversationSidebar";
import EmptyChat from "../components/chat/EmptyChat";
import { conversationKeys } from "../services/conversationCache";
import type { MessageHistory } from "../services/conversationCache";
import { sendChatMessage } from "../sockets/chatSocket";
import { useAuthStore } from "../stores/auth.store";

export default function Chat() {
    const userId = useAuthStore((state) => state.user?.id);
    const [params, setParams] = useSearchParams();
    const selectedId = params.get("conversation") || null;
    const client = useQueryClient();
    const [drafts, setDrafts] = useState<Record<string, string>>({});
    const [errors, setErrors] = useState<Record<string, string | undefined>>({});
    const [sending, setSending] = useState<Record<string, boolean>>({});
    const pending = useRef(new Set<string>());
    const list = useRef<HTMLDivElement>(null);

    function goBack() {
        const id = selectedId;
        setParams((current) => {
            const next = new URLSearchParams(current);
            next.delete("conversation");
            return next;
        }, { replace: true });
        requestAnimationFrame(() => {
            const previous = Array.from(list.current?.querySelectorAll<HTMLAnchorElement>("a") ?? [])
                .find((link) => new URL(link.href).searchParams.get("conversation") === id);
            (previous ?? list.current?.querySelector("input"))?.focus();
        });
    }

    async function send(id: string, content: string) {
        if (pending.current.has(id)) return;
        const sessionVersion = useAuthStore.getState().sessionVersion;
        pending.current.add(id);
        setSending((current) => ({ ...current, [id]: true }));
        setErrors((current) => ({ ...current, [id]: undefined }));
        try {
            const messageId = await sendChatMessage({ conversationId: id, content });
            setDrafts((current) => current[id]?.trim() === content ? { ...current, [id]: "" } : current);
            if (useAuthStore.getState().sessionVersion !== sessionVersion) return;
            const history = client.getQueryData<MessageHistory>(conversationKeys.messages(id));
            if (history?.pages.some((page) => page.messages.some((message) => message.id === messageId))) return;
        } catch (error) {
            setErrors((current) => ({ ...current, [id]: error instanceof Error ? error.message : "Couldn’t send the message." }));
        } finally {
            pending.current.delete(id);
            setSending((current) => ({ ...current, [id]: false }));
        }
        if (useAuthStore.getState().sessionVersion === sessionVersion) {
            void client.invalidateQueries({ queryKey: conversationKeys.messages(id) });
            void client.invalidateQueries({ queryKey: conversationKeys.list });
        }
    }

    if (!userId) return null;

    return (
        <div data-mobile-chat={selectedId ? "open" : undefined} className="grid h-full min-h-0 min-w-0 grid-cols-1 md:grid-cols-[minmax(220px,32%)_minmax(0,1fr)] xl:grid-cols-[296px_minmax(0,1fr)_252px] 2xl:grid-cols-[328px_minmax(0,1fr)_280px]">
            <div ref={list} className={`min-h-0 min-w-0 ${selectedId ? "hidden md:block" : ""}`}>
                <ConversationSidebar userId={userId} selectedId={selectedId} />
            </div>
            {selectedId ? (
                <ActiveConversation
                    key={selectedId}
                    id={selectedId}
                    userId={userId}
                    draft={drafts[selectedId] ?? ""}
                    sending={Boolean(sending[selectedId])}
                    error={errors[selectedId]}
                    onDraft={(value) => setDrafts((current) => ({ ...current, [selectedId]: value }))}
                    onSend={(content) => void send(selectedId, content)}
                    onBack={goBack}
                />
            ) : (
                <div className="hidden min-h-0 min-w-0 md:block xl:col-span-2"><EmptyChat /></div>
            )}
        </div>
    );
}
