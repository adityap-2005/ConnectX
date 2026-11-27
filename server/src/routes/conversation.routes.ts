import { Router } from "express";
import conversationController from "../controllers/conversation.controller";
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

export default router;