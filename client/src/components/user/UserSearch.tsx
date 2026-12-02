import { Search, X } from "lucide-react";
import { useRef, useState } from "react";
import { useOpenConversation } from "../../hooks/useOpenConversation";
import { useUserSearch } from "../../hooks/useUserSearch";
import Input from "../ui/Input";
import UserSearchResults from "./UserSearchResults";

export default function UserSearch({ autoFocus = false, onOpen }: { autoFocus?: boolean; onOpen?: () => void }) {
    const [input, setInput] = useState("");
    const wrapper = useRef<HTMLDivElement>(null);
    const search = useUserSearch(input);
    const action = useOpenConversation();

    function clearSearch() {
        setInput("");
        wrapper.current?.querySelector("input")?.focus();
    }

    return (
        <>
            <div ref={wrapper} className="relative">
                <Input
                    label="Search people"
                    hideLabel
                    type="search"
                    leadingIcon={<Search size={17} />}
                    placeholder="Search by name or email"
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    autoComplete="off"
                    autoFocus={autoFocus}
                    className="h-12 pr-12 [&::-webkit-search-cancel-button]:hidden"
                />
                {input && (
                    <button
                        type="button"
                        onClick={clearSearch}
                        aria-label="Clear search"
                        className="absolute top-1 right-1 grid size-10 place-items-center rounded-lg text-text-secondary hover:bg-background"
                    >
                        <X size={17} aria-hidden="true" />
                    </button>
                )}
            </div>
            {action.error && <p role="alert" className="mt-3 text-sm text-red-700">{action.error}</p>}
            <UserSearchResults {...search} action={action} onOpen={onOpen} />
        </>
    );
}
