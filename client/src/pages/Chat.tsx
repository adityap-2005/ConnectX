import { useEffect, useRef, useState } from "react";
import ChatDetails from "../components/chat/ChatDetails";
import ChatHeader from "../components/chat/ChatHeader";
import ConversationSidebar from "../components/chat/ConversationSidebar";
import EmptyChat from "../components/chat/EmptyChat";
import MessageInput from "../components/chat/MessageInput";
import MessageList from "../components/chat/MessageList";
import { createDemoConversations, demoContacts } from "../mocks/chat";
import { useAuthStore } from "../stores/auth.store";
import type { Participant } from "../types/chat.types";

function DemoChat({ userId }: { userId: string }) {
    const [conversations, setConversations] = useState(() => createDemoConversations(userId));
    const [selectedId, setSelectedId] = useState<string | null>(() => conversations[0]?.id ?? null);
    const [mobileChatOpen, setMobileChatOpen] = useState(false);
    const [drafts, setDrafts] = useState<Record<string, string>>({});
    const details = useRef<HTMLDialogElement>(null);
    const conversationView = useRef<HTMLElement>(null);
    const listView = useRef<HTMLDivElement>(null);
    const conversation = conversations.find(({ id }) => id === selectedId);
    const showingMobileChat = mobileChatOpen && Boolean(conversation);

    useEffect(() => {
        const wideScreen = window.matchMedia("(min-width: 80rem)");
        const closeDetailsOnDesktop = () => {
            if (wideScreen.matches) details.current?.close();
        };
        wideScreen.addEventListener("change", closeDetailsOnDesktop);
        return () => wideScreen.removeEventListener("change", closeDetailsOnDesktop);
    }, []);

    useEffect(() => {
        if (showingMobileChat && !window.matchMedia("(min-width: 48rem)").matches) {
            conversationView.current?.focus({ preventScroll: true });
        }
    }, [showingMobileChat, selectedId]);

    function selectConversation(id: string) {
        setSelectedId(id);
        setMobileChatOpen(true);
    }

    function goBack() {
        setMobileChatOpen(false);
        requestAnimationFrame(() => listView.current?.querySelector<HTMLButtonElement>('[aria-current="true"]')?.focus());
    }

    function startConversation(participant: Participant) {
        setConversations((current) => current.some(({ id }) => id === participant.id)
            ? current
            : [{ id: participant.id, participant, messages: [] }, ...current]);
        selectConversation(participant.id);
    }

    function updateDraft(id: string, value: string) {
        setDrafts((current) => ({ ...current, [id]: value }));
    }

    function sendMessage(body: string) {
        if (!conversation) return;
        const id = conversation.id;
        const message = { id: crypto.randomUUID(), senderId: userId, body, sentAt: new Date().toISOString() };
        setConversations((current) => {
            const destination = current.find((item) => item.id === id);
            if (!destination) return current;
            return [
                { ...destination, messages: [...destination.messages, message] },
                ...current.filter((item) => item.id !== id),
            ];
        });
        updateDraft(id, "");
    }

    return (
        <div data-mobile-chat={showingMobileChat ? "open" : undefined} className="grid h-full min-h-0 min-w-0 grid-cols-1 md:grid-cols-[minmax(220px,32%)_minmax(0,1fr)] xl:grid-cols-[296px_minmax(0,1fr)_252px] 2xl:grid-cols-[328px_minmax(0,1fr)_280px]">
            <div ref={listView} className={`min-h-0 min-w-0 ${showingMobileChat ? "hidden md:block" : ""}`}>
                <ConversationSidebar
                    conversations={conversations}
                    contacts={demoContacts}
                    selectedId={selectedId}
                    onSelect={selectConversation}
                    onCreate={startConversation}
                />
            </div>

            {conversation ? (
                <section
                    ref={conversationView}
                    tabIndex={-1}
                    aria-labelledby="active-chat-heading"
                    className={`min-h-0 min-w-0 flex-col outline-none ${showingMobileChat ? "flex" : "hidden md:flex"}`}
                >
                    <ChatHeader participant={conversation.participant} onBack={goBack} onDetails={() => details.current?.showModal()} />
                    <MessageList key={conversation.id} messages={conversation.messages} userId={userId} mobileChatOpen={showingMobileChat} />
                    <MessageInput
                        value={drafts[conversation.id] ?? ""}
                        onChange={(value) => updateDraft(conversation.id, value)}
                        onSend={sendMessage}
                    />
                </section>
            ) : (
                <div className="hidden min-h-0 min-w-0 md:block"><EmptyChat /></div>
            )}

            <aside className="hidden min-h-0 min-w-0 border-l border-border xl:block">
                {conversation && <ChatDetails conversation={conversation} />}
            </aside>

            <dialog
                ref={details}
                aria-label="Conversation details"
                className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(100%,21rem)] max-w-none border-l border-border bg-surface p-0 text-text-primary shadow-xl backdrop:bg-slate-900/30"
            >
                {conversation && <ChatDetails conversation={conversation} onClose={() => details.current?.close()} />}
            </dialog>
        </div>
    );
}

export default function Chat() {
    const user = useAuthStore((state) => state.user);
    return user ? <DemoChat key={user.id} userId={user.id} /> : null;
}
