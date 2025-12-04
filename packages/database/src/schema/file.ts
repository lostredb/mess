import { integer, pgTable, timestamp, varchar } from "drizzle-orm/pg-core";
import { commonFields } from "./utils";
import { messageFiles } from "./messages";
import { relations } from "drizzle-orm";

export const files = pgTable("files", {
	...commonFields,

	fileName: varchar("file_name", { length: 255 }).notNull(),
	fileSize: integer("file_size").notNull(),
	contentType: varchar("content_type", { length: 255 }).notNull(),
	createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const fileToMessageRealtion = relations(files, ({many}) => ({
	messages: many(messageFiles)
}))