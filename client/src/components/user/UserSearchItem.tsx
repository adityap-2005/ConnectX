import { MessageCircle } from "lucide-react";
import type { UserSearchResult } from "../../types/user.types";
import Avatar from "../ui/Avatar";
import Button from "../ui/Button";

export default function UserSearchItem({ user, busy, loading, onMessage }: { user: UserSearchResult; busy: boolean; loading: boolean; onMessage: () => void }) {
    return (
        <li className="flex min-w-0 items-center gap-3 px-3 py-3 sm:px-4">
            <Avatar name={user.name} className="size-10 text-xs" />
            <span className="min-w-0 flex-1 text-sm font-semibold wrap-anywhere">{user.name}</span>
            <Button variant="secondary" disabled={busy} isLoading={loading} onClick={onMessage} aria-label={`Message ${user.name}`} className="shrink-0 px-2.5! py-2! text-xs!">
                <MessageCircle size={15} aria-hidden="true" />
                Message
            </Button>
        </li>
    );
}
