export interface Participant {
    id: string;
    name: string;
    email: string;
    color: "blue" | "rose" | "violet" | "teal" | "amber" | "indigo";
}

export interface ChatMessage {
    id: string;
    senderId: string;
    body: string;
    sentAt: string;
}

export interface ChatConversation {
    id: string;
    participant: Participant;
    messages: ChatMessage[];
}
