import { auth } from "@/auth/auth";
import { db } from "@lunarweb/database";
import { messageFiles, messages } from "@lunarweb/database/schema";
import { and, eq } from "drizzle-orm";
import Elysia, { status } from "elysia";

type Message = {
    type: string,
    id: string,
    content: string
    filesIds?: string[]
}

const activeConnections = new Map<string, Set<any>>()

export const messagesWebSocket = new Elysia({
    prefix: '/ws'
})
.mount(auth.handler)
.derive({as: 'global'}, async ({request: {headers}}) => {
    const session = await auth.api.getSession({ headers })
    return { session }
})
.macro({auth: {
    async resolve({status, request: {headers}}) {
        const session = await auth.api.getSession({headers})
        if (!session) {
            return status(401, 'unauthorized')
        }
        return { session }
    }
}})
.ws('/:chatId', {
    beforeHandle: ({params, session, set }) => {
        if (!session) {
            set.status = 401
            return 'unauthorized'
        }
    },
    message: (ws, message: Message) => {
        const { chatId } = ws.data.params
        const userId = ws.data.session!.user.id

        switch (message.type) {
            case 'send_message':
                handleSendMessage(chatId, userId, message.content, message.filesIds)
                break
            case 'get_messages':
                handleGetMessages(ws, chatId)
                break
            case 'update_message':
                handleEditMessage(message.id, userId, message.content)
                break
            case 'delete_message':
                handleDeleteMessage(message.id, chatId, userId)
                break

        }
    },
    open(ws) {
        const { chatId } = ws.data.params

        if (!activeConnections.has(chatId)) {
            activeConnections.set(chatId, new Set)
        }

        activeConnections.get(chatId)?.add(ws)

        console.log('user connected to chat', chatId)

        handleGetMessages(ws, chatId)
    },
    close(ws) {
        const { chatId } = ws.data.params

        const room = activeConnections.get(chatId)

        if (room) {
            room.delete(ws)
            if (room.size === 0) {
                activeConnections.delete(chatId)
            }
        }

        console.log('user disconnected from chat', chatId)
    }
})

async function handleSendMessage(chatId: string, userId: string, content: string, filesIds?: string[]) {
    const [message] = await db.insert(messages).values({chatId, userId, message: content}).returning()

    console.log(filesIds)
    if (filesIds && filesIds.length > 0) {
        await Promise.all(
            filesIds.map(async fileId => 
                await db.insert(messageFiles).values({
                    messageId: message.id, 
                    fileId
                })
            )
        )
        const messageWithFiles = await db.query.messages.findFirst({
            where: eq(messages.id, message.id),
            with: {
                files: {
                    with: {
                        file: true
                    }
                }
            }
        })

        broadcastToChat(chatId, {
            type: 'new_message',
            message: messageWithFiles
        })
        return
    }

    broadcastToChat(chatId, {
        type: 'new_message',
        message
    })
}

async function handleGetMessages(ws: any, chatId: string) {
    const messagesHistory = await db.query.messages.findMany({
        where: eq(messages.chatId, chatId),
        with: {
            files: {
                with: {
                    file: true
                }
            }
        }
    })

    ws.send(JSON.stringify({
        type: 'messages_history',
        messages: messagesHistory
    }))
}

async function handleDeleteMessage(id: string, chatId: string, userId: string) {
    const [message] = await db.delete(messages).where(and(eq(messages.id, id), eq(messages.userId, userId))).returning()

    broadcastToChat(chatId, {
        type: 'deleted_message',
        message
    })
}

async function handleEditMessage(id: string, userId: string, content: string) {
    const [message] = await db.update(messages).set({message: content}).where(and(eq(messages.id, id), eq(messages.userId, userId))).returning()

    broadcastToChat(message.chatId, {
        type: 'updated_message',
        message
    })
}

async function broadcastToChat(chatId: string, message: any) {
    const room = activeConnections.get(chatId)

    if(room) {
        const messageString = JSON.stringify(message)
        room.forEach(client => {
            if (client.readyState === 1) {
                client.send(messageString)
            }
        })
    }
}