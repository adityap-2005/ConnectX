import prisma from "../config/prisma";

interface sendMessageInput{
    conversationId: string;
    senderId: string;
    content: string;
}

interface GetMessagesInput {
    conversationId: string;
    userId: string;
    limit: number;
    cursor?: string;
}

class MessageService{
    async sendMessage(input : sendMessageInput){
        const {conversationId , senderId, content} = input;

        return await prisma.$transaction(async (tx) => {
            const membership =
                await tx.conversationParticipant.findUnique({
                    where: {
                        conversationId_userId: {
                            conversationId,
                            userId: senderId
                        }
                    }
                });

            if (!membership) {
                throw new Error("CONVERSATION_NOT_FOUND");
            }

            const message = await tx.message.create({
                data: {
                    conversationId,
                    senderId,
                    content
                },
                include: {
                    sender: {
                        select: {
                            id: true,
                            name: true
                        }
                    }
                }
            });

            await tx.conversation.update({
                where: {
                    id: conversationId
                },
                data: {
                    updatedAt: new Date()
                }
            });

            return message;
        });
    }

    async getMessages(input: GetMessagesInput) {
        const {
            conversationId,
            userId,
            limit,
            cursor
        } = input;
    
        const membership =
            await prisma.conversationParticipant.findUnique({
                where: {
                    conversationId_userId: {
                        conversationId,
                        userId
                    }
                }
            });
    
        if (!membership) {
            throw new Error("CONVERSATION_NOT_FOUND");
        }
    
        const cursorMessage = cursor
            ? await prisma.message.findFirst({
                where: {
                    id: cursor,
                    conversationId
                },
                select: {
                    id: true,
                    createdAt: true
                }
            })
            : null;
    
        if (cursor && !cursorMessage) {
            throw new Error("INVALID_CURSOR");
        }
    
        const messages = await prisma.message.findMany({
            where: {
                conversationId,
    
                ...(cursorMessage && {
                    OR: [
                        {
                            createdAt: {
                                lt: cursorMessage.createdAt
                            }
                        },
                        {
                            createdAt: cursorMessage.createdAt,
                            id: {
                                lt: cursorMessage.id
                            }
                        }
                    ]
                })
            },
    
            orderBy: [
                { createdAt: "desc" },
                { id: "desc" }
            ],
    
            take: limit + 1,
    
            include: {
                sender: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });
    
        const hasMore = messages.length > limit;
    
        if (hasMore) {
            messages.pop();
        }
    
        const nextCursor = hasMore
            ? messages[messages.length - 1]!.id
            : null;
    
        return {
            messages: messages.reverse(),
            pagination: {
                hasMore,
                nextCursor
            }
        };
    }
}

const messageService = new MessageService();

export default messageService;