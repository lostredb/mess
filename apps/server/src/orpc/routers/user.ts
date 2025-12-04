import { db } from "@lunarweb/database";
import { user } from "@lunarweb/database/schema";
import { paramsSchema } from "@lunarweb/shared/schemas";
import { and, eq, ilike, not, or } from "drizzle-orm";
import { protectedProcedure, publicProcedure } from "../orpc";

export const userRouter = {
	session: {
		get: publicProcedure.handler(async ({ context }) => context.session),
		find: protectedProcedure
			.input(paramsSchema.partial())
			.handler(async ({ input, context }) => {
				const findInput = `%${input.key}%`;
				return await db.query.user.findMany({
					where: and(
						or(
							ilike(user.name, findInput),
							ilike(user.email, findInput),
							not(eq(user.id, context.session.user.id)),
						),
					),
				});
			}),
	},
};
