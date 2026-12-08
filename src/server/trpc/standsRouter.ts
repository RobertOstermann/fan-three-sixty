import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { requireStandAccess } from "@/server/access/stand";
import { idSchema } from "@/server/ids";
import { db } from "@/server/prisma/db";
import type { Tx } from "@/server/stands/findStand";
import { findStand } from "@/server/stands/findStand";
import { rejectTakenName } from "@/server/stands/standName";
import { makeOwner } from "@/server/stands/standOwner";
import { standSchema } from "@/server/stands/standSchema";
import { findPeople } from "@/server/users/findPeople";
import { adminProcedure, protectedProcedure, router } from "./trpc";

/** Replaces the stand's owner. A previous owner becomes a customer. */
async function setOwner(tx: Tx, id: number, ownerId: string, selfId: string) {
  const current = await tx.orm.public.StandMember.first({
    standId: id,
    role: "owner",
  });
  if ((current?.userId ?? "") === ownerId) return;
  // Admins don't give themselves roles; they already have full access
  if (ownerId === selfId) throw new TRPCError({ code: "BAD_REQUEST" });

  if (!ownerId) {
    await tx.orm.public.StandMember.where({
      standId: id,
      role: "owner",
    }).deleteAll();
    return;
  }

  const user = await tx.orm.public.User.first({ id: ownerId });
  if (!user || user.deletedAt) {
    throw new TRPCError({ code: "BAD_REQUEST" });
  }

  const membership = await tx.orm.public.StandMember.first({ userId: ownerId });
  // One stand per person, though this stand's own staff can be promoted
  if (membership && membership.standId !== id) {
    throw new TRPCError({ code: "CONFLICT" });
  }

  await makeOwner(tx, id, ownerId);
}

/** Stand administration */
export const standsRouter = router({
  list: adminProcedure.query(async () => {
    const [stands, owners] = await Promise.all([
      db.orm.public.Stand.where((s) => s.deletedAt.isNull())
        .orderBy((s) => s.name.asc())
        .all(),
      db.orm.public.StandMember.where({ role: "owner" }).include("user").all(),
    ]);

    const ownerByStand = new Map(
      owners.map((member) => [member.standId, member.user]),
    );

    return stands.map(({ id, name, isActive }) => {
      const owner = ownerByStand.get(id);

      return {
        id,
        name,
        isActive,
        ownerId: owner?.id ?? "",
        ownerName: owner?.name ?? "",
      };
    });
  }),

  /** Everyone who has signed in, with the stand they already belong to */
  people: adminProcedure.query(async ({ ctx }) => {
    const people = await findPeople();

    return people.map(({ user: { id, name, email }, member }) => ({
      id,
      name,
      email,
      standId: member?.standId,
      isSelf: id === ctx.user.id,
    }));
  }),

  /** For forms to check while typing; the database index is what enforces it */
  isNameAvailable: protectedProcedure
    .input(
      standSchema.pick({ name: true }).extend({ standId: idSchema.optional() }),
    )
    .query(async ({ ctx, input }) => {
      // Owners can check for their own stand; new stands are for admins
      if (input.standId) {
        requireStandAccess(ctx.view, input.standId, "owner");
      } else if (ctx.view.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      // Like the index: any case, among stands that are not deleted. Escaped,
      // so `%` and `_` in a name match only themselves
      const taken = await db.orm.public.Stand.where((s) => s.deletedAt.isNull())
        .where((s) => s.name.ilike(input.name.replace(/[\\%_]/g, "\\$&")))
        .first();

      return !taken || taken.id === input.standId;
    }),

  create: adminProcedure.input(standSchema).mutation(({ ctx, input }) => {
    const { ownerId, ...stand } = input;

    return db
      .transaction(async (tx) => {
        const { id } = await tx.orm.public.Stand.create(stand);
        await setOwner(tx, id, ownerId, ctx.user.id);

        return { id };
      })
      .catch(rejectTakenName);
  }),

  update: adminProcedure
    .input(standSchema.extend({ id: idSchema }))
    .mutation(({ ctx, input }) => {
      const { id, ownerId, ...stand } = input;

      return db
        .transaction(async (tx) => {
          await findStand(tx, id);
          await tx.orm.public.Stand.where({ id }).update(stand);
          await setOwner(tx, id, ownerId, ctx.user.id);

          return { id };
        })
        .catch(rejectTakenName);
    }),

  /** Archives the stand, so past orders stay intact, and frees its people. */
  delete: adminProcedure
    .input(z.object({ id: idSchema }))
    .mutation(({ input: { id } }) =>
      db.transaction(async (tx) => {
        await findStand(tx, id);

        const unfinished = await tx.orm.public.Order.where({ standId: id })
          .where((o) => o.status.neq("completed"))
          .first();
        if (unfinished) throw new TRPCError({ code: "CONFLICT" });

        await tx.orm.public.Stand.where({ id }).update({
          isActive: false,
          deletedAt: new Date(),
        });
        await tx.orm.public.StandMember.where({ standId: id }).deleteAll();

        return { id };
      }),
    ),
});
