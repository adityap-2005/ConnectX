import { z } from "zod";

export const sendMessageSchema = z.object({
    conversationId: z.string().trim().min(1),
    content: z.string().trim().min(1).max(5000)
}).strict();

export type SendMessagePayload =
    z.infer<typeof sendMessageSchema>;