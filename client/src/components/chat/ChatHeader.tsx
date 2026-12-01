import { ArrowLeft, PanelRight } from "lucide-react";
import type { Participant } from "../../types/chat.types";
import Avatar from "../ui/Avatar";

export default function ChatHeader({ participant, onBack, onDetails }: {
    participant: Participant;
    onBack: () => void;
    onDetails: () => void;
}) {
    return (
        <header className="flex h-18 shrink-0 items-center gap-3 border-b border-border bg-surface px-3 sm:px-5 xl:px-6">
            <button
                type="button"
                onClick={onBack}
                className="grid size-10 shrink-0 place-items-center rounded-xl text-text-secondary hover:bg-background md:hidden"
                aria-label="Back to conversations"
            >
                <ArrowLeft size={20} aria-hidden="true" />
            </button>
            <Avatar name={participant.name} color={participant.color} className="size-10 text-xs" />
            <div className="min-w-0 flex-1">
                <h2 id="active-chat-heading" className="truncate text-[15px] font-bold">{participant.name}</h2>
                <p className="text-xs text-text-secondary">Direct message</p>
            </div>
            <button
                type="button"
                aria-label="Open conversation details"
                aria-haspopup="dialog"
                title="Conversation details"
                onClick={onDetails}
                className="grid size-10 shrink-0 place-items-center rounded-xl border border-border text-text-secondary hover:bg-background xl:hidden"
            >
                <PanelRight size={18} aria-hidden="true" />
            </button>
        </header>
    );
}
