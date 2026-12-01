import { MessageSquare, Settings, UsersRound, LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";
import { toast } from "sonner";
import { authService } from "../../services/auth.service";
import { useAuthStore } from "../../stores/auth.store";
import Avatar from "../ui/Avatar";
import Logo from "../ui/Logo";

const destinations = [
    { to: "/chat", label: "Chats", Icon: MessageSquare },
    { to: "/people", label: "People", Icon: UsersRound },
    { to: "/settings", label: "Settings", Icon: Settings },
];

export default function NavigationSidebar({ className = "" }: { className?: string }) {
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
                    },
                },
            });
        }
    }

    return (
        <aside className={`z-20 min-w-0 shrink-0 border-t border-border bg-surface md:flex md:h-full md:w-[72px] md:flex-col md:border-t-0 md:border-r xl:w-[208px] ${className}`}>
            <div className="hidden h-22 shrink-0 items-center justify-center md:flex xl:justify-start xl:px-5">
                <Logo to="/chat" compact />
            </div>

            <nav aria-label="Dashboard" className="flex min-h-16 items-center justify-around gap-1 px-2 pb-[env(safe-area-inset-bottom)] md:min-h-0 md:flex-col md:items-stretch md:px-2.5 md:pb-0 xl:px-3">
                {destinations.map(({ to, label, Icon }) => (
                    <NavLink
                        key={to}
                        to={to}
                        title={label}
                        className={({ isActive }) => `flex min-h-12 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-2 text-[11px] font-semibold outline-offset-2 transition-colors md:flex-none xl:flex-row xl:justify-start xl:gap-3 xl:px-3 xl:text-sm ${isActive ? "bg-blue-50 text-primary" : "text-text-secondary hover:bg-background hover:text-text-primary"}`}
                    >
                        <Icon aria-hidden="true" size={19} />
                        <span className="md:sr-only xl:not-sr-only">{label}</span>
                    </NavLink>
                ))}
            </nav>

            <div className="absolute right-4 top-[17px] flex items-center gap-2 md:static md:mt-auto md:flex-col md:border-t md:border-border md:p-3 xl:flex-row xl:px-3">
                {user && (
                    <div className="flex min-w-0 items-center gap-2">
                        <Avatar name={user.name} className="size-8 text-xs" />
                        <span title={user.name} className="hidden truncate text-xs font-semibold xl:block">{user.name}</span>
                    </div>
                )}
                <button
                    type="button"
                    aria-label="Sign out"
                    title="Sign out"
                    onClick={() => void logout()}
                    className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-text-secondary hover:bg-background hover:text-text-primary xl:ml-auto"
                >
                    <LogOut size={17} aria-hidden="true" />
                </button>
            </div>
        </aside>
    );
}
