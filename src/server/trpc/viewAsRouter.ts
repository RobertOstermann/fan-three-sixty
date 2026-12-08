import { canViewAs, getOwnView } from "@/server/access/roles";
import { db } from "@/server/prisma/db";
import { protectedProcedure, router } from "./trpc";

export const viewAsRouter = router({
  /** Who the signed-in person may view as, even while viewing as someone */
  people: protectedProcedure.query(async ({ ctx }) => {
    const [users, members] = await Promise.all([
      db.orm.public.User.where((user) => user.deletedAt.isNull())
        .orderBy((user) => user.name.asc())
        .all(),
      db.orm.public.StandMember.include("stand").all(),
    ]);

    return users.flatMap((user) => {
      const member = members.find((row) => row.userId === user.id);
      const view = getOwnView(user.isAdmin, member ?? null);
      if (!canViewAs(ctx.actor.view, view)) return [];

      const { id, name, email } = user;
      return [
        {
          id,
          name,
          email,
          role: view.role,
          standName: member?.stand?.name ?? "",
        },
      ];
    });
  }),
});
