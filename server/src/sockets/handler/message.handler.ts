import type { Server, Socket } from "socket.io";
import messageService from "../../services/message.service";
import { sendMessageSchema } from "../validators/message.validator";
import { getConversationRoom } from "../utils/rooms";

type MessageAcknowledgement = (
    response: {
        success: boolean;
        message: string;
        data?: {
            messageId: string;
        };
    }
) => void;

export function registerMessageHandlers(
    io: Server,
    socket: Socket
) {
    socket.on(
        "message:send",
        async (
            payload: unknown,
            acknowledge?: MessageAcknowledgement
        ) => {
            if (typeof acknowledge !== "function") {
                return;
            }

            const validation = sendMessageSchema.safeParse(payload);

            if (!validation.success) {
                return acknowledge({
                    success: false,
                    message: "Invalid message payload"
                });
            }

            try {
                const message = await messageService.sendMessage({
                    conversationId: validation.data.conversationId,
                    content: validation.data.content,
                    senderId: socket.data.user.id
                });

                acknowledge({
                    success: true,
                    message: "Message sent successfully",
                    data: {
                        messageId: message.id
                    }
                });

                io.to(
                    getConversationRoom(message.conversationId)
                ).emit("message:new", message);

            } catch (error) {
                if (
                    error instanceof Error &&
                    error.message === "CONVERSATION_NOT_FOUND"
                ) {
                    return acknowledge({
                        success: false,
                        message: "Conversation not found"
                    });
                }

                console.error("Message sending failed:", error);

                acknowledge({
                    success: false,
                    message: "Failed to send message"
                });
            }
        }
    );
}