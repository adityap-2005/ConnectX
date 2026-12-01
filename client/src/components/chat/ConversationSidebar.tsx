import { SquarePen } from "lucide-react";
import { useState } from "react";
import type { ChatConversation, Participant } from "../../types/chat.types";
import Button from "../ui/Button";
import Avatar from "../ui/Avatar";
import ConversationList from "./ConversationList";
import ConversationSearch from "./ConversationSearch";

export default function ConversationSidebar({ conversations, contacts, selectedId, onSelect, onCreate }: {
    conversations: ChatConversation[];
    contacts: Participant[];
    selectedId: string | null;
    onSelect: (id: string) => void;
    onCreate: (participant: Participant) => void;
}) {
    const [search, setSearch] = useState("");
    const [showContacts, setShowContacts] = useState(false);
    const query = search.trim().toLowerCase();
    const filtered = conversations.filter(({ participant, messages }) =>
        [participant.name, messages.at(-1)?.body].some((text) => text?.toLowerCase().includes(query))
    );

    return (
        <section aria-labelledby="messages-heading" className="flex h-full min-h-0 min-w-0 flex-col border-border bg-surface md:border-r">
            <div className="shrink-0 px-4 pt-5 pb-4 xl:px-5">
                <div className="mb-5 flex items-center justify-between gap-3 pr-22 md:pr-0">
                    <div>
                        <h1 id="messages-heading" className="text-[25px] font-bold tracking-tight">Messages</h1>
                        <p className="mt-0.5 text-xs text-text-secondary">Demo conversations</p>
                    </div>
                    <Button
                        aria-label="New demo conversation"
                        aria-expanded={showContacts}
                        aria-controls="demo-contact-picker"
                        title="New demo conversation"
                        onClick={() => setShowContacts(!showContacts)}
                        className="size-10 shrink-0 px-0! py-0!"
                    >
                        <SquarePen size={17} aria-hidden="true" />
                    </Button>
                </div>
                <ConversationSearch value={search} onChange={setSearch} />
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-4 xl:px-3">
                <div id="demo-contact-picker" hidden={!showContacts} className="mb-3 rounded-xl border border-border p-2">
                    <p className="px-2 py-1 text-xs font-semibold text-text-secondary">Start a demo conversation</p>
                    {contacts.map((participant) => (
                        <button
                            type="button"
                            key={participant.id}
                            onClick={() => {
                                onCreate(participant);
                                setSearch("");
                                setShowContacts(false);
                            }}
                            className="flex w-full items-center gap-2 rounded-lg p-2 text-left text-sm hover:bg-background"
                        >
                            <Avatar name={participant.name} color={participant.color} className="size-7 text-[10px]" />
                            {participant.name}
                        </button>
                    ))}
                </div>

                <ConversationList
                    conversations={filtered}
                    selectedId={selectedId}
                    onSelect={onSelect}
                    searching={query.length > 0}
                />
            </div>
        </section>
    );
}
