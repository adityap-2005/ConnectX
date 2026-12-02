import { useEffect, useRef } from "react";
import { useConversation } from "../../hooks/useConversations";
import { useSocketStatus } from "../../sockets/chatSocket";
import Button from "../ui/Button";
import Spinner from "../ui/Spinner";
import ChatDetails from "./ChatDetails";
import ChatHeader from "./ChatHeader";
import ConnectionStatus from "./ConnectionStatus";
import MessageInput from "./MessageInput";
import MessageList from "./MessageList";

export default function ActiveConversation({ id, userId, draft, sending, error, onDraft, onSend, onBack }: {
    id: string;
    userId: string;
    draft: string;
    sending: boolean;
    error?: string;
    onDraft: (value: string) => void;
    onSend: (content: string) => void;
    onBack: () => void;
}) {
    const detail = useConversation(id);
    const status = useSocketStatus();
    const details = useRef<HTMLDialogElement>(null);
    const viewport = useRef<HTMLElement>(null);
    const participant = detail.data?.participants.find(({ userId: id }) => id !== userId)?.user;

    useEffect(() => {
        const wideScreen = window.matchMedia("(min-width: 80rem)");
        const closeOnDesktop = () => {
            if (wideScreen.matches) details.current?.close();
        };
        wideScreen.addEventListener("change", closeOnDesktop);
        return () => wideScreen.removeEventListener("change", closeOnDesktop);
    }, []);

    useEffect(() => {
        if (!window.matchMedia("(min-width: 48rem)").matches) viewport.current?.focus({ preventScroll: true });
    }, []);

    return (
        <>
            <section ref={viewport} tabIndex={-1} aria-label="Active conversation" className="flex min-h-0 min-w-0 flex-col outline-none">
                {participant ? (
                    <>
                        <ChatHeader participant={participant} onBack={onBack} onDetails={() => details.current?.showModal()} />
                        <ConnectionStatus />
                        <MessageList conversationId={id} userId={userId} />
                        <MessageInput value={draft} onChange={onDraft} onSend={onSend} available={status === "ready"} sending={sending} error={error} />
                    </>
                ) : (
                    <>
                        <header className="border-b border-border p-3 md:hidden">
                            <Button variant="secondary" onClick={onBack}>Back to conversations</Button>
                        </header>
                        <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center text-sm">
                            {detail.isPending ? <Spinner label="Loading conversation…" /> : (
                                <>
                                    <p role="alert">Couldn’t open this conversation.</p>
                                    <Button variant="secondary" onClick={() => void detail.refetch()}>Try again</Button>
                                </>
                            )}
                        </div>
                    </>
                )}
            </section>
            <aside className="hidden min-h-0 min-w-0 border-l border-border xl:block">
                {participant && <ChatDetails participant={participant} />}
            </aside>
            <dialog
                ref={details}
                aria-label="Conversation details"
                className="fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-[min(100%,21rem)] max-w-none border-l border-border bg-surface p-0 text-text-primary shadow-xl backdrop:bg-slate-900/30"
            >
                {participant && <ChatDetails participant={participant} onClose={() => details.current?.close()} />}
            </dialog>
        </>
    );
}
