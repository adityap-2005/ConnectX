const time = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" });
const date = new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" });
const fullDate = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" });

export function dayKey(timestamp: string) {
    return new Date(timestamp).toDateString();
}

export function formatTime(timestamp: string) {
    return time.format(new Date(timestamp));
}

export function formatConversationTime(timestamp: string) {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);
    const sent = new Date(timestamp);
    if (sent.toDateString() === today.toDateString()) return time.format(sent);
    if (sent.toDateString() === yesterday.toDateString()) return "Yesterday";
    return date.format(sent);
}

export function formatMessageDate(timestamp: string) {
    const sent = new Date(timestamp);
    return sent.toDateString() === new Date().toDateString() ? "Today" : fullDate.format(sent);
}
