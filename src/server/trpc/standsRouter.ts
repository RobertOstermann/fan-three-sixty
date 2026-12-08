import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { requireStandAccess } from "@/server/access/stand";
import { db } from "@/server/prisma/db";
import type { Tx } from "@/server/stands/findStand";
import { findStand } from "@/server/stands/findStand";
import { rejectTakenName } from "@/server/stands/standName";
import { standSchema } from "@/server/stands/standSchema";
import { adminProcedure, protectedProcedure, router } from "./trpc";

const standId = z.number().int().positive();

/** Replaces the stand's owner. A previous owner becomes a customer. */
async function setOwner(tx: Tx, id: number, ownerId: string, selfId: string) {
  const current = await tx.orm.public.StandMember.first({
    standId: id,
    role: "owner",
  });
  if ((current?.userId ?? "") === ownerId) return;
  // Admins don't give themselves roles; they already have full access
  if (ownerId === selfId) throw new TRPCError({ code: "BAD_REQUEST" });

  if (current) {
    await tx.orm.public.StandMember.where({ userId: current.userId }).delete();
  }
  if (!ownerId) return;

  const user = await tx.orm.public.User.first({ id: ownerId });
  if (!user || user.deletedAt) {
    throw new TRPCError({ code: "BAD_REQUEST" });
  }

  const membership = await tx.orm.public.StandMember.first({ userId: ownerId });
  // One stand per person, though this stand's own staff can be promoted
  if (membership && membership.standId !== id) {
    throw new TRPCError({ code: "CONFLICT" });
  }
  if (membership) {
    await tx.orm.public.StandMember.where({ userId: ownerId }).delete();
  }

  await tx.orm.public.StandMember.create({
    userId: ownerId,
    standId: id,
    role: "owner",
  });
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

    return stands.map(({ id, name, isActive }) => {
      const owner = owners.find((member) => member.standId === id)?.user;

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
    const [users, members] = await Promise.all([
      db.orm.public.User.where((u) => u.deletedAt.isNull())
        .orderBy((u) => u.name.asc())
        .all(),
      db.orm.public.StandMember.all(),
    ]);

    return users.map(({ id, name, email }) => ({
      id,
      name,
      email,
      standId: members.find((member) => member.userId === id)?.standId,
      isSelf: id === ctx.user.id,
    }));
  }),

  /** For forms to check while typing; the database index is what enforces it */
  isNameAvailable: protectedProcedure
    .input(
      standSchema.pick({ name: true }).extend({ standId: standId.optional() }),
    )
    .query(async ({ ctx, input }) => {
      // Owners can check for their own stand; new stands are for admins
      if (input.standId) {
        requireStandAccess(ctx.view, input.standId, "owner");
      } else if (ctx.view.role !== "admin") {
        throw new TRPCError({ code: "FORBIDDEN" });
      }

      const stands = await db.orm.public.Stand.where((s) =>
        s.deletedAt.isNull(),
      ).all();

      return !stands.some(
        (stand) =>
          stand.id !== input.standId &&
          stand.name.toLowerCase() === input.name.toLowerCase(),
      );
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
    .input(standSchema.extend({ id: standId }))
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
    .input(z.object({ id: standId }))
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
