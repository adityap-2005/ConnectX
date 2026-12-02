import { retrySocketConnection, useSocketStatus } from "../../sockets/chatSocket";

export default function ConnectionStatus() {
    const status = useSocketStatus();
    if (status === "ready") return null;

    const message = {
        connecting: "Connecting live messages…",
        reconnecting: "Reconnecting live messages…",
        disconnected: "Live messaging is unavailable.",
    }[status];

    return (
        <div className="flex items-center justify-between gap-3 border-b border-amber-100 bg-amber-50 px-4 py-2 text-xs text-amber-950">
            <p role="status">{message}</p>
            {status === "disconnected" && (
                <button type="button" onClick={retrySocketConnection} className="shrink-0 rounded font-semibold underline underline-offset-2">
                    Reconnect
                </button>
            )}
        </div>
    );
}
