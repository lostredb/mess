import * as pg from 'drizzle-orm/pg-core'
import { commonFields } from './utils'
import { user } from './auth'
import { relations } from 'drizzle-orm'
import { messages } from './messages'

export const chats = pg.pgTable('chats', {
    ...commonFields,
    userId: pg
        .varchar('user_id', {length: 255})
        .notNull()
        .references(() => user.id, {onDelete: 'cascade', onUpdate: 'cascade'}),
    interlocutorId: pg
        .varchar('interlocutor_id', {length: 255})
        .notNull()
        .references(() => user.id, {onDelete: 'cascade', onUpdate: 'cascade'})
})

export const chatToUsersAndMessagesRelation = relations(chats, ({one, many}) => ({
    user: one(user, {
        fields: [chats.userId],
        references: [user.id]
    }),
    interlocutor: one(user, {
        fields: [chats.interlocutorId],
        references: [user.id]
    }),
    messages: many(messages) 
}))