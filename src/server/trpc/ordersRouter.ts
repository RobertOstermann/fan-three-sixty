import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { requireStandAccess } from "@/server/access/stand";
import { MAX_QUANTITY } from "@/server/orders/orderSchema";
import { canMove, ORDER_STATUSES } from "@/server/orders/orderStatus";
import { db } from "@/server/prisma/db";
import type { Tx } from "@/server/stands/findStand";
import { protectedProcedure, router } from "./trpc";

const id = z.number().int().positive();

/** Finished orders are a record, so only unfinished ones can be changed */
const unfinished = (tx: Pick<Tx, "orm">, orderId: number, standId: number) =>
  tx.orm.public.Order.where({ id: orderId, standId }).where((order) =>
    order.status.neq("completed"),
  );

/** A procedure for the stand's staff and owner, or an admin. */
const staffProcedure = protectedProcedure
  .input(z.object({ standId: id }))
  .use(({ ctx, input, next }) => {
    requireStandAccess(ctx.view, input.standId, "staff");

    return next();
  });

/** The finished orders shown, so the list does not grow all day */
const COMPLETED_LIMIT = 20;

/** A stand's incoming orders */
export const ordersRouter = router({
  list: staffProcedure
    .input(z.object({ status: z.enum(ORDER_STATUSES) }))
    .query(async ({ input: { standId, status } }) => {
      const query = db.orm.public.Order.where({ standId, status })
        .include("items")
        .include("user");

      // Waiting orders: longest first. Finished ones: newest first
      const orders = await (status === "completed"
        ? query
            .orderBy((order) => order.createdAt.desc())
            .limit(COMPLETED_LIMIT)
            .all()
        : query.orderBy((order) => order.createdAt.asc()).all());

      return orders.map((order) => ({
        id: order.id,
        customerName: order.user?.name ?? "",
        ticketCode: order.ticketCode,
        totalCents: order.totalCents,
        createdAt: order.createdAt,
        items: order.items.map((item) => ({
          id: item.id,
          menuItemId: item.menuItemId,
          name: item.name,
          priceCents: item.priceCents,
          quantity: item.quantity,
        })),
      }));
    }),

  /** What can be added to an order */
  menu: staffProcedure.query(async ({ input: { standId } }) => {
    const items = await db.orm.public.MenuItem.where({ standId })
      .where((item) => item.deletedAt.isNull())
      .orderBy((item) => item.name.asc())
      .all();

    return items.map(({ id, name, priceCents }) => ({
      menuItemId: id,
      name,
      priceCents,
    }));
  }),

  /** Replaces an order's lines. The server sets the prices and total */
  update: staffProcedure
    .input(
      z.object({
        orderId: id,
        lines: z
          .array(
            z.object({
              menuItemId: id,
              quantity: z.number().int().min(1).max(MAX_QUANTITY),
            }),
          )
          .min(1)
          .refine(
            (lines) =>
              new Set(lines.map((line) => line.menuItemId)).size ===
              lines.length,
          ),
      }),
    )
    .mutation(({ input: { standId, orderId, lines } }) =>
      db.transaction(async (tx) => {
        // Locks the order, so it cannot be completed or edited meanwhile
        const order = await unfinished(tx, orderId, standId)
          .forUpdate()
          .first();
        if (!order) throw new TRPCError({ code: "CONFLICT" });

        const existing = await tx.orm.public.OrderItem.where({ orderId }).all();
        const menu = await tx.orm.public.MenuItem.where({ standId })
          .where((item) => item.deletedAt.isNull())
          .all();

        const next = lines.map(({ menuItemId, quantity }) => {
          // A line already ordered keeps its name and price
          const source =
            existing.find((item) => item.menuItemId === menuItemId) ??
            menu.find((item) => item.id === menuItemId);
          if (!source) throw new TRPCError({ code: "CONFLICT" });

          const { name, priceCents } = source;
          return { orderId, menuItemId, name, priceCents, quantity };
        });

        await tx.orm.public.OrderItem.where({ orderId }).deleteAll();
        for (const line of next) {
          await tx.orm.public.OrderItem.create(line);
        }
        await tx.orm.public.Order.where({ id: orderId }).update({
          totalCents: next.reduce(
            (total, line) => total + line.priceCents * line.quantity,
            0,
          ),
        });
      }),
    ),

  /** Deletes an unfinished order and its lines */
  delete: staffProcedure
    .input(z.object({ orderId: id }))
    .mutation(async ({ input: { standId, orderId } }) => {
      const deleted = await unfinished(db, orderId, standId).delete();
      if (!deleted) throw new TRPCError({ code: "CONFLICT" });
    }),

  /** Moves an order from the status the caller saw to another */
  move: staffProcedure
    .input(
      z
        .object({
          orderId: id,
          from: z.enum(ORDER_STATUSES),
          to: z.enum(ORDER_STATUSES),
        })
        .refine(({ from, to }) => canMove(from, to)),
    )
    .mutation(async ({ input: { standId, orderId, from, to } }) => {
      // Filtering on the old status stops two people from moving it twice
      const updated = await db.orm.public.Order.where({
        id: orderId,
        standId,
        status: from,
      }).update({ status: to });
      if (!updated) throw new TRPCError({ code: "CONFLICT" });
    }),
});
