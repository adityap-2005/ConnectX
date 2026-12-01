import jwt from "jsonwebtoken";
import { createHash, randomUUID } from "node:crypto";

const REFRESH_TOKEN_EXPIRY_DAYS = 7;

export function generateRefreshToken(userId: string) {
    const secret = process.env.JWT_REFRESH_SECRET;

    if (!secret) {
        throw new Error("JWT_REFRESH_SECRET is missing");
    }

    const expiresAt = new Date(
        Date.now() + REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000
    );

    const token = jwt.sign({}, secret, {
        jwtid: randomUUID(),
        subject: userId,
        expiresIn: "7d"
    });

    return { token, expiresAt };
}

export function hashRefreshToken(token: string) {
    return createHash("sha256").update(token).digest("hex");
}
