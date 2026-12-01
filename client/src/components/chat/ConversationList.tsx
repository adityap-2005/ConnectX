import { CircleAlert, MessageSquare, SearchX } from "lucide-react";
import type { ChatConversation } from "../../types/chat.types";
import Button from "../ui/Button";
import Spinner from "../ui/Spinner";
import ConversationItem from "./ConversationItem";

export function ConversationListState({ kind, onRetry }: {
    kind: "loading" | "error" | "empty" | "no-results";
    onRetry?: () => void;
}) {
    if (kind === "loading") {
        return <div className="p-6 text-sm text-text-secondary"><Spinner label="Loading conversations…" /></div>;
    }

    const Icon = kind === "error" ? CircleAlert : kind === "no-results" ? SearchX : MessageSquare;
    const text = {
        error: "Couldn’t load conversations.",
        empty: "Your conversations will appear here.",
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

export default function ConversationList({ conversations, selectedId, onSelect, searching }: {
    conversations: ChatConversation[];
    selectedId: string | null;
    onSelect: (id: string) => void;
    searching: boolean;
}) {
    if (!conversations.length) return <ConversationListState kind={searching ? "no-results" : "empty"} />;

    return (
        <ul aria-label="Conversations" className="space-y-1">
            {conversations.map((conversation) => (
                <ConversationItem
                    key={conversation.id}
                    conversation={conversation}
                    selected={conversation.id === selectedId}
                    onSelect={() => onSelect(conversation.id)}
                />
            ))}
        </ul>
    );
}
