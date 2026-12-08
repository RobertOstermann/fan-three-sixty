import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { requireStandAccess } from "@/server/access/stand";
import { canMove, ORDER_STATUSES } from "@/server/orders/orderStatus";
import { db } from "@/server/prisma/db";
import { protectedProcedure, router } from "./trpc";

const id = z.number().int().positive();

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
          name: item.name,
          quantity: item.quantity,
        })),
      }));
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
