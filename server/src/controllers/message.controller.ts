import type {
    Request,
    Response,
    NextFunction
} from "express";

import { z } from "zod";
import messageService from "../services/message.service";

const getMessagesSchema = z.object({
    limit: z.coerce.number()
        .int()
        .min(1)
        .max(100)
        .default(20),

    cursor: z.string()
        .trim()
        .min(1)
        .optional()
}).strict();

class MessageController {
    async getMessages(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        const conversationId = req.params.id;

        if (typeof conversationId !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid conversation ID"
            });
        }

        const validation =
            getMessagesSchema.safeParse(req.query);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination parameters"
            });
        }

        try {
            const result = await messageService.getMessages({
                conversationId,
                userId: req.user!.id,
                limit: validation.data.limit,

                ...(validation.data.cursor !== undefined && {
                    cursor: validation.data.cursor
                })
            });

            return res.status(200).json({
                success: true,
                message: "Messages retrieved successfully",
                data: result.messages,
                pagination: result.pagination
            });

        } catch (error) {
            if (error instanceof Error) {
                if (
                    error.message === "CONVERSATION_NOT_FOUND"
                ) {
                    return res.status(404).json({
                        success: false,
                        message: "Conversation not found"
                    });
                }

                if (error.message === "INVALID_CURSOR") {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid pagination cursor"
                    });
                }
            }

            next(error);
        }
    }
}

export default new MessageController();