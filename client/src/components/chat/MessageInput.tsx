import { Send } from "lucide-react";
import type { FormEvent } from "react";
import Button from "../ui/Button";
import Input from "../ui/Input";

export default function MessageInput({ value, onChange, onSend }: {
    value: string;
    onChange: (value: string) => void;
    onSend: (text: string) => void;
}) {
    function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const message = value.trim();
        if (message) onSend(message);
    }

    return (
        <form onSubmit={submit} aria-label="Compose a demo message" className="shrink-0 border-t border-border bg-surface px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 xl:px-6">
            <div className="mx-auto grid max-w-3xl grid-cols-[minmax(0,1fr)_auto] items-center gap-2 sm:gap-3">
                <Input
                    label="Demo message"
                    hideLabel
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    placeholder="Write a demo message…"
                    className="h-11 bg-background"
                    maxLength={2000}
                    autoComplete="off"
                />
                <Button type="submit" aria-label="Send demo message" disabled={!value.trim()} className="h-11 gap-2 px-3 sm:px-4">
                    <Send size={16} aria-hidden="true" />
                    <span className="hidden sm:inline">Send</span>
                </Button>
            </div>
        </form>
    );
}
