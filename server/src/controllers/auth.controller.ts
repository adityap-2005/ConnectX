import type { Request, Response, NextFunction } from "express";
import { z } from "zod";
import authService from "../services/auth.service";

const registerSchema = z.object({
    name: z.string().trim().min(2).max(50),
    email: z.string().trim().email(),
    password: z.string().min(8).max(72)
});

const loginSchema = z.object({
    email: z.string().trim().email(),
    password: z.string().min(1).max(72)
});

class AuthController {
    async register(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        const validation = registerSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration data",
                errors: validation.error.flatten()
            });
        }
        try {
            const user = await authService.register(validation.data);

            return res.status(201).json({
                success: true,
                message: "Registration successful",
                data: user
            });
        } catch (error) {
            if (
                error instanceof Error &&
                error.message === "EMAIL_ALREADY_EXISTS"
            ) {
                return res.status(409).json({
                    success: false,
                    message: "Email already registered"
                });
            }
            next(error);
        }
    }

    async login(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        const validation = loginSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid login data",
                errors: validation.error.flatten()
            });
        }

        try {
            const result = await authService.login(validation.data);

            res.cookie("refreshToken", result.refreshToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                path: "/api/auth",
                maxAge: 7 * 24 * 60 * 60 * 1000
            });

            const { refreshToken, ...responseData } = result;

            return res.status(200).json({
                success: true,
                message: "Login successful",
                data: responseData
            });
        } catch (error) {
            if (
                error instanceof Error &&
                error.message === "INVALID_CREDENTIALS"
            ) {
                return res.status(401).json({
                    success: false,
                    message: "Invalid email or password"
                });
            }
            next(error);
        }
    }

    async refresh(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        const refreshToken = req.cookies?.refreshToken;

        if (!refreshToken) {
            return res.status(401).json({
                success: false,
                message: "Refresh token required"
            });
        }

        try {
            const result = await authService.refreshSession(refreshToken);

            res.cookie("refreshToken", result.refreshToken, {
                httpOnly: true,
                secure: true,
                sameSite: "lax",
                path: "/api/auth",
                maxAge: 7 * 24 * 60 * 60 * 1000
            });

            return res.status(200).json({
                success: true,
                message: "Token refreshed successfully",
                data: {
                    accessToken: result.accessToken
                }
            });

        } catch (error) {
            if (
                error instanceof Error &&
                error.message === "INVALID_REFRESH_TOKEN"
            ) {
                res.clearCookie("refreshToken", {
                    httpOnly: true,
                    secure: process.env.NODE_ENV === "production",
                    sameSite: "lax",
                    path: "/api/auth"
                });

                return res.status(401).json({
                    success: false,
                    message: "Invalid or expired refresh token"
                });

            }
            next(error);
        }
    }
    
    async logout(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        const refreshToken = req.cookies?.refreshToken;
    
        try {
            if (refreshToken) {
                await authService.logoutSession(refreshToken);
            }
    
            res.clearCookie("refreshToken", {
                httpOnly: true,
                secure: process.env.NODE_ENV === "production",
                sameSite: "lax",
                path: "/api/auth"
            });
    
            return res.status(200).json({
                success: true,
                message: "Logout successful"
            });
    
        } catch (error) {
            next(error);
        }
    }
}

const authController = new AuthController();

export default authController;
