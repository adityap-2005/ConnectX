import prisma from "../config/prisma";

class ConversationService {
    async createConversation(
        currentUserId: string,
        participantId: string
    ) {
        if (currentUserId === participantId) {
            throw new Error("SELF_CONVERSATION");
        }

        const user = await prisma.user.findUnique({
            where: { id: participantId },
            select: { id: true }
        });

        if (!user) {
            throw new Error("USER_NOT_FOUND");
        }

        const existingConversation =
            await prisma.conversation.findFirst({
                where: {
                    AND: [
                        {
                            participants: {
                                some: { userId: currentUserId }
                            }
                        },
                        {
                            participants: {
                                some: { userId: participantId }
                            }
                        },
                        {
                            participants: {
                                every: {
                                    userId: {
                                        in: [currentUserId, participantId]
                                    }
                                }
                            }
                        }
                    ]
                },
                include: {
                    participants: {
                        include: {
                            user: {
                                select: {
                                    id: true,
                                    name: true
                                }
                            }
                        }
                    }
                }
            });

        if (existingConversation) {
            return {
                conversation: existingConversation,
                created: false
            };
        }

        const conversation = await prisma.conversation.create({
            data: {
                participants: {
                    create: [
                        { userId: currentUserId },
                        { userId: participantId }
                    ]
                }
            },
            include: {
                participants: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true
                            }
                        }
                    }
                }
            }
        });

        return {
            conversation,
            created: true
        };
    }

    async getConversations(currentUserId: string) {
        const conversations = await prisma.conversation.findMany({
            where: {
                participants: {
                    some: {
                        userId: currentUserId
                    }
                }
            },
            include: {
                participants: {
                    where: {
                        userId: {
                            not: currentUserId
                        }
                    },
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                lastSeenAt: true
                            }
                        }
                    }
                },
                messages: {
                    orderBy: [
                        { createdAt: "desc" },
                        { id: "desc" }
                    ],
                    take: 1,
                    select: {
                        id: true,
                        content: true,
                        senderId: true,
                        createdAt: true
                    }
                }
            },
            orderBy: {
                updatedAt: "desc"
            }
        });

        return conversations;
    }

    async getConversationById(
        conversationId: string,
        currentUserId: string
    ) {
        const conversation = await prisma.conversation.findFirst({
            where: {
                id: conversationId,
                participants: {
                    some: {
                        userId: currentUserId
                    }
                }
            },
            include: {
                participants: {
                    include: {
                        user: {
                            select: {
                                id: true,
                                name: true,
                                lastSeenAt: true
                            }
                        }
                    }
                }
            }
        });

        if (!conversation) {
            throw new Error("CONVERSATION_NOT_FOUND");
        }

        return conversation;
    }
}

const conversationService = new ConversationService();

export default conversationService;