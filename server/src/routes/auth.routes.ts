import { Router } from "express";
import { clientOrigin } from "../config/client-origin";

import authController from "../controllers/auth.controller";

const router = Router();

router.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    const origin = req.get("Origin");
    if (origin && origin !== clientOrigin) {
        return res.status(403).json({ success: false, message: "Origin not allowed" });
    }
    if (req.method === "POST" && !req.is("application/json")) {
        return res.status(415).json({ success: false, message: "Expected application/json" });
    }
    next();
});

router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/refresh", authController.refresh);
router.post("/logout", authController.logout);

export default router;
