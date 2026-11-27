import type { Request, Response, NextFunction } from "express";
import userService from "../services/user.service";
import { string, success, z } from "zod";
import prisma from "../config/prisma";
import strict from "node:assert/strict";

const updateProfileSchema = z.object({
    name: z.string().trim().min(2).max(50)
}).strict();

class UserController {
    async getProfile(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            console.log("req.user:", req.user);
            const user = await userService.getProfile(req.user!.id);

            console.log("User : ", user);

            res.status(200).json({
                success: true,
                message: "Profile retrieved successfully",
                data: user
            });
        } catch (error) {
            if (error instanceof Error &&
                error.message == "USER_NOT_FOUND"
            ) {
                return res.status(404).json({
                    success: false,
                    message: "User not found"
                });
            }

            next(error);
        }
    }

    async getPublicProfile(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        try {
            const userId = req.params.id;

            if (typeof userId !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "Invalid user ID"
                });
            }

            const user = await userService.getPublicProfile(userId);

            return res.status(200).json({
                success: true,
                message: "User Profile fetched successfully",
                data: user
            });
        } catch (error) {
            if (error instanceof Error &&
                error.message === "USER_NOT_FOUND"
            ) {
                return res.status(404).json({
                    success: false,
                    message: "User not found"
                });

                next(error);
            }
        }
    }

    async updateProfile(
        req: Request,
        res: Response,
        next: NextFunction
    ) {
        const validation = updateProfileSchema.safeParse(req.body);

        if (!validation.success) {
            return res.status(400).json({
                success: false,
                message: "Invalid profile data",
                errors: validation.error.flatten()
            });
        }
        try {
            const userId = req.user!.id;

            const user = await userService.updateProfile(
                userId,
                validation.data.name
            );

            return res.status(200).json({
                success : true,
                message : "Profile updated successfully",
                data : user
            });
        } catch (error) {
            next(error);
        }
    }

    async searchUsers(
        req : Request,
        res : Response,
        next : NextFunction
    ){
        const query = req.query.q;
        
        if(typeof query !== "string" || query.trim().length < 2){
            return res.status(400).json({
                success: false,
                message: "Search query must contain at least 2 characters"
            });
        }

        try {
            const users = await userService.searchUsers(
                query.trim() ,
                req.user!.id
            );

            return res.status(200).json({
                success : true,
                message: "Users retrieved successfully",
                data : users
            })
        } catch (error) {
            next(error);
        }
    }
}

const userController = new UserController();

export default userController;
