import Avatar from "../components/ui/Avatar";
import { useAuthStore } from "../stores/auth.store";

export default function Settings() {
    const user = useAuthStore((state) => state.user);

    return (
        <section className="h-full overflow-y-auto bg-background">
            <header className="border-b border-border bg-surface px-5 py-5 pr-24 md:px-7">
                <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
            </header>
            {user && (
                <section aria-labelledby="profile-heading" className="m-5 max-w-xl rounded-2xl border border-border bg-surface p-5 md:m-7">
                    <h2 id="profile-heading" className="mb-4 text-sm font-bold">Your profile</h2>
                    <div className="flex items-center gap-3">
                        <Avatar name={user.name} />
                        <div className="min-w-0">
                            <p className="font-semibold wrap-anywhere">{user.name}</p>
                            <p className="text-sm text-text-secondary wrap-anywhere">{user.email}</p>
                        </div>
                    </div>
                </section>
            )}
        </section>
    );
}
