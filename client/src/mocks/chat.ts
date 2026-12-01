import type { ChatConversation, Participant } from "../types/chat.types";

const participants: Participant[] = [
    { id: "maya", name: "Maya Chen", email: "maya@example.test", color: "violet" },
    { id: "jordan", name: "Jordan Lee", email: "jordan@example.test", color: "teal" },
    { id: "amelia", name: "Amelia Brooks", email: "amelia@example.test", color: "rose" },
    { id: "lucas", name: "Lucas Reed", email: "lucas@example.test", color: "amber" },
    { id: "sofia", name: "Sofia Patel", email: "sofia@example.test", color: "indigo" },
    { id: "noah", name: "Noah Williams", email: "noah@example.test", color: "blue" },
    { id: "avery", name: "Avery Morgan", email: "avery@example.test", color: "rose" },
    { id: "imani", name: "Imani Okafor", email: "imani@example.test", color: "teal" },
];

export const demoContacts = participants.slice(6);

export function createDemoConversations(userId: string): ChatConversation[] {
    const now = new Date();
    const at = (daysAgo: number, hours: number, minutes: number) => {
        const date = new Date(now);
        date.setDate(date.getDate() - daysAgo - 1);
        date.setHours(hours, minutes, 0, 0);
        return date.toISOString();
    };

    const mayaMessages: [boolean, string, string][] = [
        [false, "Hey! I took a look at the first pass of the chat layout. The split view makes it much easier to move between conversations.", at(1, 15, 18)],
        [true, "Glad it reads well. I’ll tighten the spacing and give the messages a little more room.", at(1, 15, 24)],
        [false, "Good morning! I put together a few notes from yesterday’s review.", at(0, 9, 12)],
        [false, "Could we keep the conversation header visible while the messages scroll? That would make longer threads easier to follow.", at(0, 9, 14)],
        [true, "Absolutely. The header and composer will stay put. I’m also giving the details panel its own space on desktop.", at(0, 9, 26)],
        [false, "Perfect. Let’s do a quick pass on the mobile view once that’s in.", at(0, 9, 41)],
        [true, "Sounds good. I’ll check the list and chat views at smaller widths this afternoon.", at(0, 9, 48)],
        [false, "Thanks! Send me your notes when you’re ready.", at(0, 10, 2)],
    ];
    const previews = [
        "That works for me. See you then!",
        "I added a few notes to the outline.",
        "Thanks for the heads-up.",
        "Let’s pick this up tomorrow.",
        "The new layout looks much clearer.",
    ];

    return participants.slice(0, 6).map((participant, index) => {
        const entries: [boolean, string, string][] = index === 0
            ? mayaMessages
            : [[false, previews[index - 1], at(index, 10, 0)]];

        return {
            id: participant.id,
            participant,
            messages: entries.map(([outgoing, body, sentAt], messageIndex) => ({
                id: `${participant.id}-${messageIndex}`,
                senderId: outgoing ? userId : participant.id,
                body,
                sentAt,
            })),
        };
    });
}
