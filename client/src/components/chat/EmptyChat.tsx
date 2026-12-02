import { MessageSquare } from "lucide-react";

export default function EmptyChat() {
    return (
        <section className="grid h-full min-h-0 place-items-center bg-background px-6 text-center">
            <div className="flex max-w-xs flex-col items-center gap-3">
                <span className="grid size-12 place-items-center rounded-2xl bg-blue-50 text-primary">
                    <MessageSquare size={23} aria-hidden="true" />
                </span>
                <h2 className="text-lg font-bold">Select a conversation</h2>
                <p className="text-sm leading-relaxed text-text-secondary">Choose a conversation to see its messages, or start a new one.</p>
            </div>
        </section>
    );
}
