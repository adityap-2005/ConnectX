import { Send } from "lucide-react";
import type { FormEvent } from "react";
import Button from "../ui/Button";

const maxLength = 5000;

export default function MessageInput({ value, onChange, onSend, available, sending, error }: {
    value: string;
    onChange: (value: string) => void;
    onSend: (text: string) => void;
    available: boolean;
    sending: boolean;
    error?: string;
}) {
    const canSend = available && !sending && Boolean(value.trim()) && value.trim().length <= maxLength;

    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (canSend) onSend(value.trim());
    }

    return (
        <form onSubmit={submit} aria-label="Compose a message" className="shrink-0 border-t border-border bg-surface px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 xl:px-6">
            {error && <p role="alert" className="mx-auto mb-2 max-w-3xl text-xs text-red-700">{error}</p>}
            <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-end gap-2 sm:gap-3">
                <textarea
                    aria-label="Message"
                    rows={2}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) return;
                        event.preventDefault();
                        if (canSend) event.currentTarget.form?.requestSubmit();
                    }}
                    placeholder="Write a message…"
                    className="max-h-40 min-w-0 resize-y rounded-xl border border-border bg-background px-3 py-2 text-base outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 sm:text-sm"
                    maxLength={maxLength}
                />
                <Button type="submit" aria-label="Send message" disabled={!canSend} isLoading={sending} className="h-11 gap-2 px-3 sm:px-4">
                    <Send size={16} aria-hidden="true" />
                    <span className="hidden sm:inline">Send</span>
                </Button>
            </div>
        </form>
    );
}
