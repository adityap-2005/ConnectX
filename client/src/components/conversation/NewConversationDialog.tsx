import { SquarePen, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import Button from "../ui/Button";
import UserSearch from "../user/UserSearch";

export default function NewConversationDialog() {
    const dialog = useRef<HTMLDialogElement>(null);
    const [isOpen, setIsOpen] = useState(false);
    const headingId = useId();

    function openDialog() {
        dialog.current?.showModal();
        setIsOpen(true);
    }

    return (
        <>
            <Button
                aria-label="New conversation"
                aria-haspopup="dialog"
                title="New conversation"
                onClick={openDialog}
                className="size-10 shrink-0 px-0! py-0!"
            >
                <SquarePen size={17} aria-hidden="true" />
            </Button>

            <dialog
                ref={dialog}
                onClose={() => setIsOpen(false)}
                onKeyDown={(event) => {
                    if (event.key === "Escape") {
                        event.preventDefault();
                        event.currentTarget.close();
                    }
                }}
                aria-labelledby={headingId}
                className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto overscroll-contain rounded-2xl border border-border bg-surface p-0 text-text-primary shadow-xl backdrop:bg-slate-900/35"
            >
                <div className="flex items-start justify-between gap-4 border-b border-border px-4 py-4 sm:px-6">
                    <div>
                        <h2 id={headingId} className="text-lg font-bold tracking-tight">New conversation</h2>
                        <p className="mt-1 text-sm text-text-secondary">Find someone by name or email.</p>
                    </div>
                    <button
                        type="button"
                        onClick={() => dialog.current?.close()}
                        aria-label="Close new conversation"
                        className="grid size-10 shrink-0 place-items-center rounded-lg text-text-secondary hover:bg-background"
                    >
                        <X size={19} aria-hidden="true" />
                    </button>
                </div>
                <div className="px-4 py-4 sm:px-6">
                    {isOpen && <UserSearch autoFocus onOpen={() => dialog.current?.close()} />}
                </div>
            </dialog>
        </>
    );
}
