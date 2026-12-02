import UserSearch from "../components/user/UserSearch";

export default function People() {
    return (
        <section aria-labelledby="people-heading" className="h-full overflow-y-auto overscroll-contain bg-background">
            <header className="border-b border-border bg-surface px-5 py-5 pr-24 md:px-7">
                <h1 id="people-heading" className="text-2xl font-bold tracking-tight">People</h1>
            </header>
            <div className="mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 md:py-9">
                <section aria-labelledby="directory-heading" className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
                    <h2 id="directory-heading" className="text-lg font-bold tracking-tight">Find people</h2>
                    <p className="mt-1 mb-5 text-sm text-text-secondary">Search for people on ConnectX by name or email.</p>
                    <UserSearch />
                </section>
            </div>
        </section>
    );
}
