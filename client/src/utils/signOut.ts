import { toast } from "sonner";
import { authService } from "../services/auth.service";
import { useAuthStore } from "../stores/auth.store";

export async function signOut() {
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
                    if (useAuthStore.getState().sessionVersion === failedSession) void signOut();
                },
            },
        });
    }
}
