import { randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";

interface AccessTokenPayload {
    sub: string;
    email: string;
}

export function generateAccessToken(user : AccessTokenPayload){
    const secret = process.env.JWT_ACCESS_SECRET;

    if(!secret){
        throw new Error("JWT_ACCESS_SECRET is missing");
    }

    return jwt.sign(
        {
            email : user.email
        },
        secret,
        {
            jwtid: randomUUID(),
            subject : user.sub,
            expiresIn : "15m"
        }
    );
}
