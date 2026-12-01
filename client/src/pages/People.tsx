import { UsersRound } from "lucide-react";

export default function People() {
    return (
        <section className="flex h-full flex-col bg-background">
            <header className="border-b border-border bg-surface px-5 py-5 pr-24 md:px-7">
                <h1 className="text-2xl font-bold tracking-tight">People</h1>
            </header>
            <div className="grid flex-1 place-items-center px-8 text-center">
                <div className="flex max-w-xs flex-col items-center gap-3">
                    <span className="grid size-12 place-items-center rounded-2xl bg-blue-50 text-primary">
                        <UsersRound size={22} aria-hidden="true" />
                    </span>
                    <p className="text-sm text-text-secondary">Contact search will be available when the People directory is connected.</p>
                </div>
            </div>
        </section>
    );
}
