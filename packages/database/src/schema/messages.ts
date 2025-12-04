import * as pg from 'drizzle-orm/pg-core'
import { commonFields } from './utils'
import { user } from './auth'
import { chats } from './chats'
import { relations } from 'drizzle-orm'
import { files } from './file'

export const messageFiles = pg.pgTable('message_files', {
    id: pg.uuid('id').primaryKey().defaultRandom(),
    messageId: pg.varchar('message_id', { length: 255 })
        .notNull()
        .references(() => messages.id, { onDelete: 'cascade' }),
    fileId: pg.varchar('file_id', { length: 255 })
        .notNull()
        .references(() => files.id, { onDelete: 'cascade' }),
    order: pg.integer('order').notNull().default(0)
})

export const messageFilesToFileAndMessageRealtion = relations(messageFiles, ({ one }) => ({
    message: one(messages, {
        fields: [messageFiles.messageId],
        references :[messages.id]
    }),
    file: one(files, {
        fields: [messageFiles.fileId],
        references: [files.id]
    })
}))

export const messages = pg.pgTable('messages', {
    ...commonFields,
    message: pg
        .text('message')
        .notNull(),
    userId: pg
        .varchar('user_id', {length: 255})
        .notNull()
        .references(() => user.id, {onDelete: 'cascade', onUpdate: 'cascade'}),
    chatId: pg
        .varchar('chat_id', {length: 255})
        .notNull()
        .references(() => chats.id, {onDelete: 'cascade', onUpdate: 'cascade'}),
})

export const messageToUserChatAndFilesRelation = relations(messages, ({ one, many }) => ({
    user: one(user, {
        fields: [messages.userId],
        references: [user.id]
    }),
    chat: one(chats, {
        fields: [messages.chatId],
        references: [chats.id]
    }),
    files: many(messageFiles)
}))