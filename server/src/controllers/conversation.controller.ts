import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import conversationService from "../services/conversation.service";

const createConversationSchema = z.object({
    participantId: z.string().trim().min(1)
}).strict();

class ConversationController {
    async createConversation(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        const validation = createConversationSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid participant ID"
            });
        }

        try {
            const result = await conversationService.createConversation(
                req.user!.id,
                validation.data.participantId
            );

            return res.status(result.created ? 201 : 200).json({
                success: true,
                message: result.created
                    ? "Conversation created successfully"
                    : "Conversation already exists",
                data: result.conversation
            });

        } catch (error) {
            if (error instanceof Error) {
                if (error.message === "SELF_CONVERSATION") {
                    return res.status(400).json({
                        success: false,
                        message: "Cannot create conversation with yourself"
                    });
                }

                if (error.message === "USER_NOT_FOUND") {
                    return res.status(404).json({
                        success: false,
                        message: "User not found"
                    });
                }
            }

            next(error);
        }
    }

    async getConversations(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            const conversations =
                await conversationService.getConversations(
                    req.user!.id
                );

            return res.status(200).json({
                success: true,
                message: "Conversations retrieved successfully",
                data: conversations
            });
        } catch (error) {
            next(error);
        }
    }

    async getConversationById(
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

        try {
            const conversation =
                await conversationService.getConversationById(
                    conversationId,
                    req.user!.id
                );

            return res.status(200).json({
                success: true,
                message: "Conversation retrieved successfully",
                data: conversation
            });

        } catch (error) {
            if (
                error instanceof Error &&
                error.message === "CONVERSATION_NOT_FOUND"
            ) {
                return res.status(404).json({
                    success: false,
                    message: "Conversation not found"
                });
            }

            next(error);
        }
    }
}

const conversationController = new ConversationController();

export default conversationController;