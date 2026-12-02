import { CircleAlert, MessageSquare, SearchX } from "lucide-react";
import type { ConversationSummary } from "../../types/chat.types";
import Button from "../ui/Button";
import ConversationItem from "./ConversationItem";

export function ConversationListState({ kind, onRetry }: {
    kind: "loading" | "error" | "empty" | "no-results";
    onRetry?: () => void;
}) {
    if (kind === "loading") {
        return (
            <div role="status" aria-label="Loading conversations" className="space-y-1">
                {[0, 1, 2, 3].map((row) => (
                    <div key={row} aria-hidden="true" className="flex items-center gap-3 px-3 py-3 motion-safe:animate-pulse">
                        <span className="size-10 rounded-full bg-message-incoming" />
                        <div className="space-y-2">
                            <span className="block h-3 w-24 rounded bg-message-incoming" />
                            <span className="block h-2 w-32 rounded bg-message-incoming" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    const Icon = kind === "error" ? CircleAlert : kind === "no-results" ? SearchX : MessageSquare;
    const text = {
        error: "Couldn’t load conversations.",
        empty: "Start a conversation to see it here.",
        "no-results": "No conversations match your search.",
    }[kind];

    return (
        <div role={kind === "error" ? "alert" : "status"} className="flex flex-col items-center gap-3 px-5 py-8 text-center text-sm text-text-secondary">
            <Icon size={22} aria-hidden="true" />
            <p>{text}</p>
            {kind === "error" && onRetry && <Button variant="secondary" onClick={onRetry}>Try again</Button>}
        </div>
    );
}

export default function ConversationList({ conversations, selectedId, userId, searching }: {
    conversations: ConversationSummary[];
    selectedId: string | null;
    userId: string;
    searching: boolean;
}) {
    if (!conversations.length) return <ConversationListState kind={searching ? "no-results" : "empty"} />;

    return (
        <ul aria-label="Conversations" className="space-y-1">
            {conversations.map((conversation) => (
                <ConversationItem key={conversation.id} conversation={conversation} userId={userId} selected={conversation.id === selectedId} />
            ))}
        </ul>
    );
}
