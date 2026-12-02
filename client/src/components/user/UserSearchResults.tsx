import { CircleAlert, Search, SearchX } from "lucide-react";
import type { useOpenConversation } from "../../hooks/useOpenConversation";
import type { useUserSearch } from "../../hooks/useUserSearch";
import Button from "../ui/Button";
import UserSearchItem from "./UserSearchItem";

export default function UserSearchResults({ query, term, isDebouncing, action, onOpen }: ReturnType<typeof useUserSearch> & { action: ReturnType<typeof useOpenConversation>; onOpen?: () => void }) {
    if (term.length < 2) {
        return (
            <div className="flex flex-col items-center gap-3 px-4 py-9 text-center text-sm text-text-secondary">
                <Search className="text-primary" size={22} aria-hidden="true" />
                <p role="status">Enter at least two characters to search.</p>
            </div>
        );
    }

    if (isDebouncing || query.isPending) {
        return (
            <div role="status" className="mt-3 divide-y divide-border rounded-xl border border-border" aria-label="Searching for people">
                {[0, 1, 2].map((row) => (
                    <div key={row} aria-hidden="true" className="flex items-center gap-3 p-3 motion-safe:animate-pulse">
                        <span className="size-10 shrink-0 rounded-full bg-message-incoming" />
                        <span className="h-3 w-32 max-w-full rounded-full bg-message-incoming" />
                    </div>
                ))}
            </div>
        );
    }

    if (query.isError) {
        return (
            <div className="flex flex-col items-center gap-3 px-4 py-8 text-center text-sm">
                <CircleAlert size={22} className="text-text-secondary" aria-hidden="true" />
                <p role="alert">Couldn’t search for people. Try again.</p>
                <Button variant="secondary" isLoading={query.isFetching} onClick={() => void query.refetch()}>
                    Try again
                </Button>
            </div>
        );
    }

    if (!query.data.length) {
        return (
            <div className="flex flex-col items-center gap-3 px-4 py-9 text-center text-sm text-text-secondary">
                <SearchX size={22} aria-hidden="true" />
                <p role="status">No people found. Try a different name or email.</p>
            </div>
        );
    }

    return (
        <div className="mt-4">
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <p role="status" className="text-xs font-semibold text-text-primary">
                    {query.data.length} {query.data.length === 1 ? "person" : "people"} found
                </p>
            </div>
            <ul aria-label="People found" className="divide-y divide-border rounded-xl border border-border bg-surface">
                {query.data.map((user) => (
                    <UserSearchItem
                        key={user.id}
                        user={user}
                        busy={action.isOpening}
                        loading={action.isOpening && action.openingUserId === user.id}
                        onMessage={() => void action.openConversation(user.id, onOpen)}
                    />
                ))}
            </ul>
        </div>
    );
}
