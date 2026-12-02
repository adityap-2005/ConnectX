import { Clock, MessageSquare, X } from "lucide-react";
import type { Participant } from "../../types/chat.types";
import Avatar from "../ui/Avatar";

export default function ChatDetails({ participant, onClose }: {
    participant: Participant;
    onClose?: () => void;
}) {
    return (
        <section aria-label="Conversation details" className="flex h-full flex-col overflow-y-auto overscroll-contain bg-surface">
            <header className="flex h-18 shrink-0 items-center justify-between gap-2 border-b border-border px-5">
                <h2 className="text-sm font-bold">Conversation details</h2>
                {onClose && (
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close conversation details"
                        className="grid size-10 shrink-0 place-items-center rounded-lg text-text-secondary hover:bg-background"
                    >
                        <X size={19} aria-hidden="true" />
                    </button>
                )}
            </header>
            <div className="flex flex-col items-center px-5 pt-7 pb-6 text-center">
                <Avatar name={participant.name} className="size-18 text-2xl" />
                <p className="mt-3 max-w-full wrap-anywhere text-lg font-bold tracking-tight">{participant.name}</p>
            </div>
            <dl className="mx-5 space-y-4 border-t border-border py-5">
                {participant.lastSeenAt && (
                    <div className="flex items-start gap-3">
                        <Clock className="mt-0.5 shrink-0 text-text-secondary" size={16} aria-hidden="true" />
                        <div>
                            <dt className="text-[11px] font-medium text-text-secondary">Last seen</dt>
                            <dd className="mt-1 text-xs font-medium">
                                <time dateTime={participant.lastSeenAt}>{new Date(participant.lastSeenAt).toLocaleString()}</time>
                            </dd>
                        </div>
                    </div>
                )}
                <div className="flex items-start gap-3">
                    <MessageSquare className="mt-0.5 shrink-0 text-text-secondary" size={16} aria-hidden="true" />
                    <div>
                        <dt className="text-[11px] font-medium text-text-secondary">Conversation type</dt>
                        <dd className="mt-1 text-xs font-medium">Direct message</dd>
                    </div>
                </div>
            </dl>
        </section>
    );
}
