import prisma from "../config/prisma";

interface sendMessageInput{
    conversationId: string;
    senderId: string;
    content: string;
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
}

const messageService = new MessageService();

export default messageService;