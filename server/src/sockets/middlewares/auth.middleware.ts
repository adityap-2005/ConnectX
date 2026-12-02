import type { Socket } from "socket.io";
import jwt from "jsonwebtoken";

export function authenticateSocket(
    socket : Socket,
    next : (err? : Error) => void
){
    const token = socket.handshake.auth?.token;

    if(typeof token !== "string" ||!token){
        return next(new Error("AUTHENTICATION REQUIRED"));
    }

    const secret = process.env.JWT_ACCESS_SECRET;

    if(!secret){
        return next(new Error("INTERNAL_SERVER_ERROR"));
    }
    
    try {
        const decoded = jwt.verify(token, secret);

        if (
            typeof decoded !== "object" ||
            typeof decoded.sub !== "string" ||
            typeof decoded.email !== "string"
        ) {
            return next(new Error("INVALID_TOKEN"));
        }

        socket.data.user = {
            id : decoded.sub,
            email : decoded.email
        }
    } catch (error) {
        return next(new Error("INVALID_OR_EXPIRED_TOKEN"));
    }

    next();
}
