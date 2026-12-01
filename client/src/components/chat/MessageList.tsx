import { Fragment, useLayoutEffect, useRef } from "react";
import type { ChatMessage } from "../../types/chat.types";
import { dayKey, formatMessageDate } from "../../utils/chatDate";
import MessageBubble from "./MessageBubble";

export default function MessageList({ messages, userId, mobileChatOpen }: {
    messages: ChatMessage[];
    userId: string;
    mobileChatOpen: boolean;
}) {
    const viewport = useRef<HTMLDivElement>(null);

    useLayoutEffect(() => {
        const list = viewport.current;
        if (list) list.scrollTop = list.scrollHeight;
    }, [messages, mobileChatOpen]);

    return (
        <div
            ref={viewport}
            role="log"
            aria-label="Messages"
            tabIndex={0}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-[#f7f9fd] px-4 py-5 focus-visible:outline-2 focus-visible:outline-primary focus-visible:-outline-offset-2 sm:px-6 xl:px-8"
        >
            {messages.length === 0 ? (
                <p className="grid h-full place-items-center text-center text-sm text-text-secondary">Start with a demo message.</p>
            ) : (
                <ol className="mx-auto flex min-h-full max-w-3xl flex-col justify-end gap-3">
                    {messages.map((message, index) => {
                        const previous = messages[index - 1];
                        return (
                            <Fragment key={message.id}>
                                {(!previous || dayKey(previous.sentAt) !== dayKey(message.sentAt)) && (
                                    <li className="my-2 flex items-center gap-3 text-[11px] font-medium text-text-secondary">
                                        <span aria-hidden="true" className="h-px flex-1 bg-border" />
                                        <time dateTime={message.sentAt}>{formatMessageDate(message.sentAt)}</time>
                                        <span aria-hidden="true" className="h-px flex-1 bg-border" />
                                    </li>
                                )}
                                <MessageBubble message={message} outgoing={message.senderId === userId} />
                            </Fragment>
                        );
                    })}
                </ol>
            )}
        </div>
    );
}
