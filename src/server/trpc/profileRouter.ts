import { db } from "@/server/prisma/db";
import { profileSchema } from "@/server/users/userSchema";
import { protectedProcedure, router } from "./trpc";

/** A person's own details, whatever role they are viewing as */
export const profileRouter = router({
  update: protectedProcedure
    .input(profileSchema)
    .mutation(async ({ ctx, input: { name } }) => {
      await db.orm.public.User.where({ id: ctx.user.id }).update({ name });
    }),
});
