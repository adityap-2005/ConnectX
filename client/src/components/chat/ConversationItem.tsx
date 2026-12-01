import type { ChatConversation } from "../../types/chat.types";
import { formatConversationTime } from "../../utils/chatDate";
import Avatar from "../ui/Avatar";

export default function ConversationItem({ conversation, selected, onSelect }: {
    conversation: ChatConversation;
    selected: boolean;
    onSelect: () => void;
}) {
    const { participant, messages } = conversation;
    const latest = messages.at(-1);

    return (
        <li>
            <button
                type="button"
                aria-current={selected ? "true" : undefined}
                onClick={onSelect}
                className={`relative flex w-full min-w-0 items-center gap-3 rounded-xl px-3 py-3 text-left outline-offset-[-2px] transition-colors ${selected ? "bg-blue-50" : "hover:bg-background"}`}
            >
                {selected && <span aria-hidden="true" className="absolute inset-y-3 left-0 w-0.75 rounded-r-full bg-primary" />}
                <Avatar name={participant.name} color={participant.color} className="size-10 text-xs" />
                <span className="min-w-0 flex-1">
                    <span className="flex items-baseline justify-between gap-2">
                        <span className="truncate text-sm font-semibold">{participant.name}</span>
                        {latest && (
                            <time dateTime={latest.sentAt} className="shrink-0 text-[11px] text-text-secondary">
                                {formatConversationTime(latest.sentAt)}
                            </time>
                        )}
                    </span>
                    <span className="mt-1 block truncate text-xs leading-5 text-text-secondary">
                        {latest?.body ?? "New conversation"}
                    </span>
                </span>
            </button>
        </li>
    );
}
