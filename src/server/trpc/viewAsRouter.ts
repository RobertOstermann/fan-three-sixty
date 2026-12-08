import { canViewAs, getOwnView } from "@/server/access/roles";
import { findPeople } from "@/server/users/findPeople";
import { protectedProcedure, router } from "./trpc";

export const viewAsRouter = router({
  /** Who the signed-in person may view as, even while viewing as someone */
  people: protectedProcedure.query(async ({ ctx }) => {
    const people = await findPeople();

    return people.flatMap(({ user, member }) => {
      const view = getOwnView(user.isAdmin, member);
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
