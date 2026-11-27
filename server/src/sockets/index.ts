import { Server as HTTPServer } from "node:http";
import { Server } from "socket.io";
import { authenticateSocket } from "./middlewares/auth.middleware";
import { initializeRooms } from "./handler/room.handler";
import { registerMessageHandlers } from "./handler/message.handler";

let ioInstance: Server | null = null;

export function getIO(): Server {
    if (!ioInstance) {
        throw new Error("SOCKET_IO_NOT_INITIALIZED");
    }

    return ioInstance;
}

export function initializeSocket(httpServer: HTTPServer) {
    const io = new Server(httpServer, {
        cors: {
            origin: process.env.CLIENT_URL || "http://localhost:5173",
            credentials: true
        }
    });

    ioInstance = io;

    io.use(authenticateSocket);

    io.on("connection", async (socket) => {
        console.log("Socket connected:", socket.id);
        console.log("User ID:", socket.data.user.id);
        console.log("User email:", socket.data.user.email);

        socket.on("disconnect", (reason) => {
            console.log("Socket disconnected:", socket.id);
            console.log("Reason:", reason);
        });

        try {
            await initializeRooms(socket);

            if (!socket.connected) return;

            registerMessageHandlers(io, socket);

            console.log("Joined rooms:", [...socket.rooms]);

            socket.emit("socket:ready");

        } catch (error) {
            console.error("Room initialization failed:", error);
            socket.disconnect(true);
        }
    });

    return io;
}
