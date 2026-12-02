import { Fragment, useLayoutEffect, useMemo, useRef } from "react";
import { useMessageHistory } from "../../hooks/useConversations";
import { compareMessages } from "../../services/conversationCache";
import { dayKey, formatMessageDate } from "../../utils/chatDate";
import Button from "../ui/Button";
import Spinner from "../ui/Spinner";
import MessageBubble from "./MessageBubble";

export default function MessageList({ conversationId, userId }: { conversationId: string; userId: string }) {
    const history = useMessageHistory(conversationId);
    const viewport = useRef<HTMLDivElement>(null);
    const nearBottom = useRef(true);
    const anchor = useRef<{ id: string; top: number } | null>(null);
    const messages = useMemo(() => {
        const byId = new Map(history.data?.pages.flatMap((page) => page.messages.map((message) => [message.id, message] as const)));
        return [...byId.values()].sort(compareMessages);
    }, [history.data]);

    useLayoutEffect(() => {
        const list = viewport.current;
        if (!list) return;
        if (anchor.current) {
            const old = anchor.current;
            const item = document.getElementById(`message-${old.id}`);
            if (item) list.scrollTop += item.getBoundingClientRect().top - old.top;
            anchor.current = null;
        } else if (nearBottom.current) {
            list.scrollTop = list.scrollHeight;
        }
    }, [messages]);

    function loadOlder() {
        if (!history.hasNextPage || history.isFetching || anchor.current) return;
        const first = messages[0];
        const item = first && document.getElementById(`message-${first.id}`);
        if (item) anchor.current = { id: first.id, top: item.getBoundingClientRect().top };
        void history.fetchNextPage({ cancelRefetch: false }).then((result) => {
            if (result.isFetchNextPageError || result.data === history.data) anchor.current = null;
        });
    }

    return (
        <div
            ref={viewport}
            role="log"
            aria-label="Messages"
            tabIndex={0}
            onScroll={(event) => {
                const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
                nearBottom.current = scrollHeight - clientHeight - scrollTop < 100;
                if (scrollTop < 100 && scrollHeight > clientHeight && !history.isFetchNextPageError) loadOlder();
            }}
            className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-background px-4 py-5 [overflow-anchor:none] focus-visible:outline-2 focus-visible:outline-primary focus-visible:-outline-offset-2 sm:px-6 xl:px-8"
        >
            {history.isPending ? (
                <div className="grid h-full place-items-center text-sm text-text-secondary"><Spinner label="Loading messages…" /></div>
            ) : history.isError && !history.data ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 text-center text-sm">
                    <p role="alert">Couldn’t load messages.</p>
                    <Button variant="secondary" onClick={() => void history.refetch()}>Try again</Button>
                </div>
            ) : messages.length === 0 ? (
                <p className="grid h-full place-items-center text-center text-sm text-text-secondary">No messages yet.</p>
            ) : (
                <ol className="mx-auto flex min-h-full max-w-3xl flex-col justify-end gap-2">
                    {history.hasNextPage && (
                        <li className="self-center">
                            <Button variant="secondary" disabled={history.isFetching} isLoading={history.isFetchingNextPage} onClick={loadOlder}>
                                {history.isFetchNextPageError ? "Retry loading older messages" : "Load older messages"}
                            </Button>
                        </li>
                    )}
                    {messages.map((message, index) => {
                        const previous = messages[index - 1];
                        const newDay = !previous || dayKey(previous.createdAt) !== dayKey(message.createdAt);
                        const grouped = !newDay && previous.senderId === message.senderId &&
                            Date.parse(message.createdAt) - Date.parse(previous.createdAt) < 5 * 60_000;
                        return (
                            <Fragment key={message.id}>
                                {newDay && (
                                    <li className="my-2 flex items-center gap-3 text-[11px] font-medium text-text-secondary">
                                        <span aria-hidden="true" className="h-px flex-1 bg-border" />
                                        <time dateTime={message.createdAt}>{formatMessageDate(message.createdAt)}</time>
                                        <span aria-hidden="true" className="h-px flex-1 bg-border" />
                                    </li>
                                )}
                                <MessageBubble message={message} outgoing={message.senderId === userId} grouped={grouped} />
                            </Fragment>
                        );
                    })}
                </ol>
            )}
        </div>
    );
}
