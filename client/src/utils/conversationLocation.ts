export function conversationLocation(id: string) {
    return `/chat?${new URLSearchParams({ conversation: id })}`;
}
