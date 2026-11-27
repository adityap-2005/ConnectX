import type { Socket, Server } from "socket.io";
import prisma from "../../config/prisma";
import { getUserRoom, getConversationRoom } from "../utils/rooms";

export async function initializeRooms(socket : Socket){
    const userId = socket.data.user.id;

    const memberships = await prisma.conversationParticipant.findMany({
        where : {
            id : userId
        },
        select : {
            conversationId : true
        }
    });

    const conversationRooms = memberships.map(
        (membership) => {
            return getConversationRoom(membership.conversationId);
        }
    );

    await socket.join([
        getUserRoom(userId),
        ...conversationRooms
    ]);
}

export async function synchronizeConversationRooms(
    io: Server,
    conversationId: string,
    participantIds: string[]
) {
    const conversationRoom =
        getConversationRoom(conversationId);

    for (const userId of participantIds) {
        await io
            .in(getUserRoom(userId))
            .socketsJoin(conversationRoom);
    }
}
