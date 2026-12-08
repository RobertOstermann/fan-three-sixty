import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { db } from "@/server/prisma/db";
import type { Tx } from "@/server/stands/findStand";
import { findStand } from "@/server/stands/findStand";
import { userRoleSchema } from "@/server/users/userSchema";
import { adminProcedure, router } from "./trpc";

const userId = z.object({ id: z.string().min(1) });

/** Locks the user for the transaction. Deleted users are not found. */
async function findUser(tx: Tx, id: string) {
  const user = await tx.orm.public.User.where({ id }).forUpdate().first();
  if (!user || user.deletedAt) throw new TRPCError({ code: "NOT_FOUND" });

  return user;
}

/** User administration */
export const usersRouter = router({
  list: adminProcedure.query(async ({ ctx }) => {
    const [users, members] = await Promise.all([
      db.orm.public.User.where((u) => u.deletedAt.isNull())
        .orderBy((u) => u.name.asc())
        .all(),
      db.orm.public.StandMember.include("stand").all(),
    ]);

    return users.map(({ id, name, email, isAdmin }) => {
      const member = members.find((row) => row.userId === id);

      return {
        id,
        name,
        email,
        isAdmin,
        standRole: member?.role ?? ("none" as const),
        standId: member?.standId ?? 0,
        standName: member?.stand?.name ?? "",
        isSelf: id === ctx.user.id,
      };
    });
  }),

  setRole: adminProcedure
    .input(userId.and(userRoleSchema))
    .mutation(({ ctx, input: { id, isAdmin, standRole, standId } }) => {
      // Admins already have full access, and this way there is always one
      if (id === ctx.user.id) {
        throw new TRPCError({ code: "BAD_REQUEST" });
      }

      return db.transaction(async (tx) => {
        await findUser(tx, id);
        await tx.orm.public.User.where({ id }).update({ isAdmin });
        await tx.orm.public.StandMember.where({ userId: id }).deleteAll();
        if (standRole === "none") return;

        await findStand(tx, standId);
        // A stand has one owner; the previous one becomes a customer
        if (standRole === "owner") {
          await tx.orm.public.StandMember.where({
            standId,
            role: "owner",
          }).deleteAll();
        }
        await tx.orm.public.StandMember.create({
          userId: id,
          standId,
          role: standRole,
        });
      });
    }),

  /** Archives the person, so their orders stay intact. */
  delete: adminProcedure.input(userId).mutation(({ ctx, input: { id } }) => {
    if (id === ctx.user.id) throw new TRPCError({ code: "BAD_REQUEST" });

    return db.transaction(async (tx) => {
      await findUser(tx, id);
      await tx.orm.public.User.where({ id }).update({
        isAdmin: false,
        deletedAt: new Date(),
      });
      await tx.orm.public.StandMember.where({ userId: id }).deleteAll();
    });
  }),
});
