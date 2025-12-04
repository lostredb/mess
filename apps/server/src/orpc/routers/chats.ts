import { chatSchema, paramsSchema } from "@lunarweb/shared/schemas";
import { protectedProcedure } from "../orpc";
import { db } from "@lunarweb/database";
import { chats, messages } from "@lunarweb/database/schema";
import { and, desc, eq, or } from 'drizzle-orm'

export const chatRouter = {
    get: protectedProcedure.handler(async ({context}) => {
        const id = context.session.user.id
        const chatsFBD = await db.query.chats.findMany({
            where: or(
                eq(chats.userId, id),
                eq(chats.interlocutorId, id)
            ),
            with: {
                user: true,
                interlocutor: true,
                messages: {
                    orderBy: desc(messages.createdAt),
                    limit: 1
                }
            }
        })

        return chatsFBD
    }),

    create: protectedProcedure.input(chatSchema).handler(async ({input, context}) => {
        const chat = await db.query.chats.findFirst({
            where: and(
                or(
                    eq(chats.userId, input.interlocutorId),
                    eq(chats.interlocutorId, input.interlocutorId)
                ),
                or(
                    eq(chats.userId, context.session.user.id),
                    eq(chats.interlocutorId, context.session.user.id)
                )
            ) 
        })
        if (!chat) {
            return await db.insert(chats).values({userId: context.session.user.id, ...input}).returning()
        }
    }),

    delete: protectedProcedure.input(paramsSchema).handler(async ({input}) => {
        await db.delete(chats).where(eq(chats.id, input.key))
    }),

    getChat: protectedProcedure.input(paramsSchema).handler(async ({input, context}) => {
        const chat = await db.query.chats.findFirst({
            where: eq(chats.id, input.key),
            with: {
                interlocutor: true,
                user: true
            }
        })

        return chat!.user.id !== context.session.user.id ? chat!.user : chat!.interlocutor
    })
}