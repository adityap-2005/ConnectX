import type { ChatMessage } from "../../types/chat.types";
import { formatTime } from "../../utils/chatDate";

export default function MessageBubble({ message, outgoing }: { message: ChatMessage; outgoing: boolean }) {
    return (
        <li className={`flex flex-col gap-1.5 ${outgoing ? "items-end" : "items-start"}`}>
            <div className={`max-w-[min(86%,34rem)] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap ${outgoing ? "rounded-br-sm bg-primary text-white" : "rounded-bl-sm bg-message-incoming text-text-primary"}`}>
                <span className="sr-only">{outgoing ? "You: " : "Received: "}</span>
                {message.body}
            </div>
            <time dateTime={message.sentAt} className="px-1 text-[11px] tabular-nums text-text-secondary">
                {formatTime(message.sentAt)}
            </time>
        </li>
    );
}
