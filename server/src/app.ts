import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import conversationRoutes from "./routes/conversation.routes";

const app = express();

app.use(cors({
    origin : process.env.CLIENT_URL,
    credentials : true
}));

app.use(cookieParser());
app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/conversations", conversationRoutes);

app.get("/health", (req, res)=>{
    res.status(200).json({
        success : true,
        message : "ConnectX API is running"
    })
});

export default app;