import { Router } from "express";
import userController from "../controllers/user.controller";
import { authenticate } from "../middlewares/auth.middleware";

const router = Router();

router.get("/me", authenticate, userController.getProfile);
router.get("/:id", authenticate, userController.getPublicProfile);
router.patch("/me", authenticate, userController.updateProfile);
router.get("/search", authenticate, userController.searchUsers);

export default router;
