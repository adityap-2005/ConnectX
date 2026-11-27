import prisma from "../config/prisma";
class UserService {
    async getProfile(userId: string) {
        const user = await prisma.user.findUnique({
            where: {
                id: userId
            },
            select: {
                id: true,
                name: true,
                email: true,
                lastSeenAt: true,
                createdAt: true
            }
        });

        if (!user) {
            throw new Error("USER_NOT_FOUND");
        }

        return user;
    }

    async getPublicProfile(userId: string) {
        const user = await prisma.user.findUnique({
            where: {
                id: userId
            },
            select: {
                id: true,
                name: true,
                createdAt: true
            }
        });

        if (!user) {
            throw new Error("USER_NOT_FOUND");
        }
        return user;
    }

    async updateProfile(userId: string, name: string) {
        const user = await prisma.user.update({
            where: {
                id: userId
            },
            data: {
                name
            },
            select: {
                id: true,
                name: true,
                email: true,
                lastSeenAt: true,
                createdAt: true,
                updatedAt: true
            }
        });

        return user;
    }


    async searchUsers(query: string, currentUserId: string) {
        const users = await prisma.user.findMany({
            where: {
                AND: [
                    {
                        id: {
                            not: currentUserId
                        }
                    },
                    {
                        OR: [
                            {
                                name: {
                                    contains: query,
                                    mode: "insensitive"
                                }
                            },
                            {
                                email: {
                                    contains: query,
                                    mode: "insensitive"
                                }
                            }
                        ]
                    }
                ]
            },
            select: {
                id: true,
                name: true,
                createdAt: true
            },
            take: 20,
            orderBy: {
                name: "asc"
            }
        });

        return users;
    }

}

const userService = new UserService();

export default userService;