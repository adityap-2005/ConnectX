import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { ErrorRequestHandler } from "express";
import { clientOrigin } from "./config/client-origin";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import conversationRoutes from "./routes/conversation.routes";

const app = express();

app.use(cors({
    origin: clientOrigin,
    credentials: true
}));

app.use(cookieParser());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/conversations", conversationRoutes);

const handleSessionError: ErrorRequestHandler = (error, _req, res, next) => {
    if (res.headersSent) return next(error);
    const status = [400, 413, 415].includes(error?.status) ? error.status : 500;
    res.set("Cache-Control", "no-store").status(status).json({
        success: false,
        message: status === 500 ? "Authentication service unavailable" : "Invalid request body"
    });
};

app.use(["/api/auth", "/api/users/me"], handleSessionError);

app.get("/health", (req, res)=>{
    res.status(200).json({
        success : true,
        message : "ConnectX API is running"
    })
});

if (process.env.NODE_ENV === "production") {
    const frontendPath = fileURLToPath(
        new URL("../../client/dist/", import.meta.url)
    );

    app.use(express.static(frontendPath));

    app.get("/{*splat}", (req, res, next) => {
        if (
            req.path === "/api" ||
            req.path.startsWith("/api/") ||
            req.path.startsWith("/socket.io/")
        ) {
            return next();
        }

        res.sendFile(path.join(frontendPath, "index.html"));
    });
}

export default app;
