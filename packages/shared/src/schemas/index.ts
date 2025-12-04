import { z } from "zod/v4";

export const someSchema = z.object({
	test: z.string(),
});

export const chatSchema = z.object({
	interlocutorId: z.string()
})

export const paramsSchema = z.object({
	key: z.string()
})

export const fileSchema = z.object({
	file: z.file()
})
