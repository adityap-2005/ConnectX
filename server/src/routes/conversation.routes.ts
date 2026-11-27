import { Router } from "express";
import conversationController from "../controllers/conversation.controller";
import messageController from "../controllers/message.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

router.post(
    "/",
    authenticate,
    conversationController.createConversation
);

router.get(
    "/",
    authenticate,
    conversationController.getConversations
);

router.get(
    "/:id",
    authenticate,
    conversationController.getConversationById
);

router.get(
    "/:id/messages",
    authenticate,
    messageController.getMessages
);

export default router;