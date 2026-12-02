import type { ConversationSummary } from "../../types/chat.types";
import { conversationLocation } from "../../utils/conversationLocation";
import { formatConversationTime } from "../../utils/chatDate";
import { Link } from "react-router-dom";
import Avatar from "../ui/Avatar";

export default function ConversationItem({ conversation, userId, selected }: {
    conversation: ConversationSummary;
    userId: string;
    selected: boolean;
}) {
    const participant = conversation.participants.find(({ userId: id }) => id !== userId)?.user;
    const name = participant?.name ?? "Conversation";
    const latest = conversation.messages[0];
    const timestamp = latest?.createdAt ?? conversation.updatedAt;

    return (
        <li>
            <Link
                to={conversationLocation(conversation.id)}
                aria-current={selected ? "true" : undefined}
                className={`relative flex w-full min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-left outline-offset-[-2px] transition-colors ${selected ? "bg-blue-50" : "hover:bg-background"}`}
            >
                {selected && <span aria-hidden="true" className="absolute inset-y-3 left-0 w-0.75 rounded-r-full bg-primary" />}
                <Avatar name={name} className="size-10 text-xs" />
                <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-semibold" title={name}>{name}</span>
                        <time dateTime={timestamp} className="shrink-0 text-[11px] text-text-secondary">{formatConversationTime(timestamp)}</time>
                    </span>
                    <span className="mt-1 block truncate text-xs leading-5 text-text-secondary">
                        {latest ? `${latest.senderId === userId ? "You: " : ""}${latest.content}` : "No messages yet"}
                    </span>
                </span>
            </Link>
        </li>
    );
}
