import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { toast } from "sonner";
import Avatar from "../components/ui/Avatar";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Spinner from "../components/ui/Spinner";
import { userService } from "../services/user.service";
import { useAuthStore } from "../stores/auth.store";
import { getApiError } from "../utils/apiError";
import { signOut } from "../utils/signOut";

const profileKey = ["users", "me"] as const;

export default function Settings() {
    const user = useAuthStore((state) => state.user);
    const client = useQueryClient();
    const profile = useQuery({ queryKey: profileKey, queryFn: ({ signal }) => userService.getProfile(signal), retry: false });
    const [draft, setDraft] = useState<string | null>(null);
    const [validation, setValidation] = useState("");
    const name = draft ?? profile.data?.name ?? user?.name ?? "";

    const update = useMutation({
        mutationFn: userService.updateProfile,
    });

    async function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (update.isPending) return;
        const nextName = name.trim();
        if (nextName.length < 2 || nextName.length > 50) {
            setValidation("Enter a name between 2 and 50 characters.");
            return;
        }
        const { sessionVersion } = useAuthStore.getState();
        try {
            const saved = await update.mutateAsync(nextName);
            if (useAuthStore.getState().sessionVersion !== sessionVersion) return;
            await client.cancelQueries({ queryKey: profileKey });
            if (useAuthStore.getState().sessionVersion !== sessionVersion) return;
            client.setQueryData(profileKey, saved);
            useAuthStore.getState().updateUser({ id: saved.id, name: saved.name, email: saved.email });
            void client.invalidateQueries({ queryKey: ["users", "search"] });
            setDraft(null);
            toast.success("Profile updated.", { id: "profile-update" });
        } catch (error) {
            if (useAuthStore.getState().sessionVersion === sessionVersion) {
                toast.error(getApiError(error), { id: "profile-update" });
            }
        }
    }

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
                    {profile.isPending && <div className="mt-4 text-sm text-text-secondary"><Spinner label="Loading profile…" /></div>}
                    {profile.isError && (
                        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
                            <p role="alert">Couldn’t load your profile.</p>
                            <Button variant="secondary" onClick={() => void profile.refetch()}>Try again</Button>
                        </div>
                    )}
                    {profile.data && (
                        <form onSubmit={(event) => void save(event)} className="mt-5 space-y-4">
                            <Input
                                label="Display name"
                                value={name}
                                onChange={(event) => { setDraft(event.target.value); setValidation(""); }}
                                error={validation}
                                autoComplete="name"
                                maxLength={50}
                                disabled={update.isPending}
                            />
                            <Button type="submit" isLoading={update.isPending} disabled={name.trim() === profile.data.name}>Save changes</Button>
                        </form>
                    )}
                    <div className="mt-6 border-t border-border pt-5">
                        <Button variant="secondary" onClick={() => void signOut()}>
                            <LogOut size={16} aria-hidden="true" /> Sign out
                        </Button>
                    </div>
                </section>
            )}
        </section>
    );
}
