import { useState } from "react";
import { useConversations } from "../../hooks/useConversations";
import NewConversationDialog from "../conversation/NewConversationDialog";
import ConversationList, { ConversationListState } from "./ConversationList";
import ConversationSearch from "./ConversationSearch";

export default function ConversationSidebar({ userId, selectedId }: { userId: string; selectedId: string | null }) {
    const [search, setSearch] = useState("");
    const conversations = useConversations();
    const query = search.trim().toLowerCase();
    const filtered = conversations.data?.filter(({ participants, messages }) =>
        [participants.find(({ userId: id }) => id !== userId)?.user.name, messages[0]?.content]
            .some((text) => text?.toLowerCase().includes(query))
    );

    return (
        <section aria-labelledby="messages-heading" className="flex h-full min-h-0 min-w-0 flex-col border-border bg-surface md:border-r">
            <div className="shrink-0 px-4 pt-5 pb-4 xl:px-5">
                <div className="mb-5 flex items-center justify-between gap-3 pr-22 md:pr-0">
                    <h1 id="messages-heading" className="text-[25px] font-bold tracking-tight">Messages</h1>
                    <NewConversationDialog />
                </div>
                <ConversationSearch value={search} onChange={setSearch} />
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-4 xl:px-3">
                {conversations.isPending ? <ConversationListState kind="loading" />
                    : conversations.isError && !filtered ? <ConversationListState kind="error" onRetry={() => void conversations.refetch()} />
                    : <ConversationList conversations={filtered ?? []} selectedId={selectedId} userId={userId} searching={query.length > 0} />}
            </div>
        </section>
    );
}
