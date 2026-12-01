import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../config/prisma";
import { generateAccessToken } from "../utils/token";
import { generateRefreshToken, hashRefreshToken } from "../utils/refresh-token";

interface RegisterInput{
    name : string,
    email : string,
    password : string
}

interface LoginInput{
    email : string,
    password : string
}

class AuthService{
    async register(input : RegisterInput){
        const name = input.name.trim();
        const email = input.email.trim().toLowerCase();

        const existingUser = await prisma.user.findFirst({
            where: { email: { equals: email, mode: "insensitive" } }
        });

        if(existingUser){
            throw new Error("EMAIL_ALREADY_EXISTS");
        }

        const passwordHash = await bcrypt.hash(input.password, 12);

        return prisma.user.create({
            data : {
                name,
                email,
                passwordHash
            },
            select : {
                id : true,
                name : true,
                email : true,
                createdAt : true
            }
        }).catch((error: unknown) => {
            if (typeof error === "object" && error !== null &&
                "code" in error && error.code === "P2002") {
                throw new Error("EMAIL_ALREADY_EXISTS");
            }
            throw error;
        });
    }

    async login(input : LoginInput){
        const normalizedEmail = input.email.trim().toLowerCase();

        const user = await prisma.user.findUnique({
            where: { email: normalizedEmail }
        }) ?? await prisma.user.findUnique({
            where: { email: input.email.trim() }
        });


        if(!user){
            throw new Error("INVALID_CREDENTIALS");
        }

        const isValidPassword = await bcrypt.compare(input.password, user.passwordHash);

        if(!isValidPassword){
            throw new Error("INVALID_CREDENTIALS");
        }

        const accessToken = generateAccessToken({
            email : normalizedEmail,
            sub : user.id
        });

        const {token : refreshToken, expiresAt} = generateRefreshToken(user.id);

        await prisma.refreshToken.create({
            data : {
                tokenHash : hashRefreshToken(refreshToken),
                userId : user.id,
                expiresAt : expiresAt
            }
        });

        return {
            user : {
                id : user.id,
                name : user.name,
                email : user.email,
            },
            accessToken,
            refreshToken
        };
    }

    async refreshSession(token : string){
        const secret = process.env.JWT_REFRESH_SECRET;

        if(!secret){
            throw new Error("JWT_REFRESH_SECRET is missing");
        }

        let decoded;

        try {
            decoded = jwt.verify(token, secret);

            if (
                typeof decoded === "string" ||
                typeof decoded.sub !== "string"
            ) {
                throw new Error("INVALID_REFRESH_TOKEN");
            }
        } catch (error) {
            throw new Error("INVALID_REFRESH_TOKEN");
        }

        const tokenHash = hashRefreshToken(token);

        const storedToken = await prisma.refreshToken.findUnique({
            where : {tokenHash},
            include : {
                user : {
                    select : {
                        id : true,
                        email : true
                    }
                }
            }
        });

        if (
            !storedToken ||
            storedToken.revokedAt ||
            storedToken.expiresAt <= new Date() ||
            storedToken.userId !== decoded.sub
        ) {
            throw new Error("INVALID_REFRESH_TOKEN");
        }

        const {token : newRefreshToken, expiresAt} = generateRefreshToken(storedToken.userId);

        const newAccessToken = generateAccessToken({
            email : storedToken.user.email,
            sub : storedToken.user.id
        });

        await prisma.$transaction(async (tx) =>{
            const revoked = await tx.refreshToken.updateMany({
                where : {
                    id : storedToken.id,
                    revokedAt : null,
                    expiresAt : {
                        gt : new Date()
                    }
                },
                data : {
                    revokedAt : new Date()
                }
            });

            if (revoked.count !== 1) {
                throw new Error("INVALID_REFRESH_TOKEN");
            }

            await tx.refreshToken.create({
                data: {
                    tokenHash: hashRefreshToken(newRefreshToken),
                    userId: storedToken.userId,
                    expiresAt
                }
            });
        });

        return {
            accessToken : newAccessToken,
            refreshToken : newRefreshToken
        };
    }

    async logoutSession(token: string) {
        const tokenHash = hashRefreshToken(token);

        await prisma.refreshToken.updateMany({
            where: {
                tokenHash,
                revokedAt: null
            },
            data: {
                revokedAt: new Date()
            }
        });
    }
}

const authService = new AuthService();

export default authService;
