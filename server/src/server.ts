import "dotenv/config";
import { createServer } from "node:http";
import app from "./app";
import prisma from "./config/prisma";
import { initializeSocket } from "./sockets";

const PORT = process.env.PORT || 5000;

const server = createServer(app);

async function startServer() {
    try {
        await prisma.$connect();
        console.log("Database connected successfully");

        initializeSocket(server);

        server.listen(PORT, () => {
            console.log(`ConnectX server running on port ${PORT}`);
        });

    } catch (error) {
        console.log("Server startup failed :", error);
        process.exit(1);
    }
}

startServer();