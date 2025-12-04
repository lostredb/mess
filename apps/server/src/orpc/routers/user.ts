import { fileSchema, paramsSchema } from "@lunarweb/shared/schemas";
import { publicProcedure, protectedProcedure } from "../orpc";
import { db } from "@lunarweb/database";
import { and, eq, ilike, not, or } from "drizzle-orm";
import { user } from "@lunarweb/database/schema";

export const userRouter = {
	session: {
		get: publicProcedure.handler(async ({ context }) => context.session),
		find: protectedProcedure.input(paramsSchema.partial()).handler(async ({input, context}) => {
			const findInput = `%${input.key}%`
			return await db.query.user.findMany({
				where: and(
					or(
					ilike(user.name, findInput),
					ilike(user.email, findInput)
					),
				)
			}).then(users => users.filter(u => u.id !== context.session.user.id))
		}),
	},
};
