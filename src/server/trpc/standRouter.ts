import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { requireStandAccess } from "@/server/access/stand";
import { db } from "@/server/prisma/db";
import { findStand } from "@/server/stands/findStand";
import type { FoodImage } from "@/server/stands/foodImages";
import { SAMPLE_MENU } from "@/server/stands/sampleMenu";
import { rejectTakenName } from "@/server/stands/standName";
import {
  menuItemSchema,
  staffSchema,
  standDetailsSchema,
} from "@/server/stands/standSchema";
import { protectedProcedure, router } from "./trpc";

const id = z.number().int().positive();

/** A procedure only the stand's owner, or an admin, may call. */
const ownerProcedure = protectedProcedure
  .input(z.object({ standId: id }))
  .use(({ ctx, input, next }) => {
    requireStandAccess(ctx.view, input.standId, "owner");

    return next();
  });

const toItem = ({ name, price, image }: z.infer<typeof menuItemSchema>) => ({
  name,
  image,
  priceCents: Math.round(price * 100),
});

/** Running one stand: its details, menu, and staff */
export const standRouter = router({
  get: ownerProcedure.query(async ({ input: { standId } }) => {
    const stand = await db.orm.public.Stand.first({ id: standId });
    if (!stand || stand.deletedAt) throw new TRPCError({ code: "NOT_FOUND" });

    const [items, staff, owner] = await Promise.all([
      db.orm.public.MenuItem.where({ standId })
        .where((item) => item.deletedAt.isNull())
        .orderBy((item) => item.name.asc())
        .all(),
      db.orm.public.StandMember.where({ standId, role: "staff" })
        .include("user")
        .all(),
      db.orm.public.StandMember.where({ standId, role: "owner" })
        .include("user")
        .first(),
    ]);

    return {
      id: stand.id,
      name: stand.name,
      isActive: stand.isActive,
      owner: owner?.user
        ? { name: owner.user.name, email: owner.user.email }
        : null,
      items: items.map((item) => ({
        id: item.id,
        name: item.name,
        priceCents: item.priceCents,
        image: item.image as FoodImage,
      })),
      staff: staff.map(({ userId, user }) => ({
        userId,
        name: user?.name ?? "",
        email: user?.email ?? "",
      })),
    };
  }),

  update: ownerProcedure
    .input(standDetailsSchema)
    .mutation(({ input: { standId, ...details } }) =>
      db
        .transaction(async (tx) => {
          await findStand(tx, standId);
          await tx.orm.public.Stand.where({ id: standId }).update(details);
        })
        .catch(rejectTakenName),
    ),

  /** Creates an item, or updates one when `itemId` is given */
  saveItem: ownerProcedure
    .input(menuItemSchema.extend({ itemId: id.optional() }))
    .mutation(({ input: { standId, itemId, ...item } }) =>
      db.transaction(async (tx) => {
        await findStand(tx, standId);

        if (!itemId) {
          await tx.orm.public.MenuItem.create({ standId, ...toItem(item) });
          return;
        }

        // The stand is part of the filter: access was checked for it only
        const updated = await tx.orm.public.MenuItem.where({
          id: itemId,
          standId,
        })
          .where((row) => row.deletedAt.isNull())
          .update(toItem(item));
        if (!updated) throw new TRPCError({ code: "NOT_FOUND" });
      }),
    ),

  /** Fills an empty menu with the sample items */
  addSampleMenu: ownerProcedure.mutation(({ input: { standId } }) =>
    db.transaction(async (tx) => {
      // The lock stops two requests from both finding the menu empty
      await findStand(tx, standId);

      const existing = await tx.orm.public.MenuItem.where({ standId })
        .where((item) => item.deletedAt.isNull())
        .first();
      if (existing) throw new TRPCError({ code: "CONFLICT" });

      for (const item of SAMPLE_MENU) {
        await tx.orm.public.MenuItem.create({ standId, ...item });
      }
    }),
  ),

  /** Archives the item, so past orders stay intact */
  deleteItem: ownerProcedure
    .input(z.object({ itemId: id }))
    .mutation(async ({ input: { standId, itemId } }) => {
      await db.orm.public.MenuItem.where({ id: itemId, standId }).update({
        deletedAt: new Date(),
      });
    }),

  addStaff: ownerProcedure
    .input(staffSchema)
    .mutation(({ ctx, input: { standId, email } }) =>
      db.transaction(async (tx) => {
        await findStand(tx, standId);

        const user = await tx.orm.public.User.first({ email });
        // They must have signed in once
        if (!user || user.deletedAt) {
          throw new TRPCError({ code: "NOT_FOUND" });
        }

        // Admins don't give themselves roles
        if (user.id === ctx.user.id) {
          throw new TRPCError({ code: "BAD_REQUEST" });
        }

        // One stand per person
        const membership = await tx.orm.public.StandMember.first({
          userId: user.id,
        });
        if (membership) throw new TRPCError({ code: "CONFLICT" });

        await tx.orm.public.StandMember.create({
          userId: user.id,
          standId,
          role: "staff",
        });
      }),
    ),

  removeStaff: ownerProcedure
    .input(z.object({ userId: z.string().min(1) }))
    .mutation(async ({ input: { standId, userId } }) => {
      await db.orm.public.StandMember.where({
        userId,
        standId,
        role: "staff",
      }).delete();
    }),
});
