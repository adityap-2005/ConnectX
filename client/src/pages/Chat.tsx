import { toast } from "sonner";
import Button from "../components/ui/Button";
import { authService } from "../services/auth.service";
import { useAuthStore } from "../stores/auth.store";

export default function Chat() {
    const user = useAuthStore((state) => state.user);

    async function logout() {
        try {
            await authService.logout();
            toast.dismiss("logout-failed");
        } catch {
            const failedSession = useAuthStore.getState().sessionVersion;
            toast.error("Signed out in this tab. Server sign-out failed, so reloading may restore your session.", {
                id: "logout-failed",
                action: {
                    label: "Retry sign-out",
                    onClick: () => {
                        if (useAuthStore.getState().sessionVersion === failedSession) void logout();
                    }
                }
            });
        }
    }

    return (
        <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
            <h1 className="text-3xl font-bold">Chat Dashboard</h1>
            <p>Welcome, {user?.name}</p>
            <p>{user?.email}</p>
            <Button onClick={() => void logout()}>Sign out</Button>
        </main>
    );
}
