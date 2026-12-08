import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { idSchema } from "@/server/ids";
import { placeOrderSchema } from "@/server/orders/orderSchema";
import { totalCents } from "@/server/orders/orderTotal";
import { isValidTicket } from "@/server/orders/tickets";
import { db } from "@/server/prisma/db";
import { findStand } from "@/server/stands/findStand";
import type { FoodImage } from "@/server/stands/foodImages";
import { menuItems, toMenuItem } from "@/server/stands/menuItems";
import { protectedProcedure, router } from "./trpc";

/** Ordering ahead, for any signed-in person */
export const customerRouter = router({
  /** The stands taking orders */
  stands: protectedProcedure.query(async () => {
    const stands = await db.orm.public.Stand.where({ isActive: true })
      .where((s) => s.deletedAt.isNull())
      .orderBy((s) => s.name.asc())
      .all();

    return stands.map(({ id, name }) => ({ id, name }));
  }),

  menu: protectedProcedure
    .input(z.object({ standId: idSchema }))
    .query(async ({ input: { standId } }) => {
      const stand = await db.orm.public.Stand.first({ id: standId });
      if (!stand || stand.deletedAt || !stand.isActive) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      const items = await menuItems(db, standId).all();

      return { name: stand.name, items: items.map(toMenuItem) };
    }),

  placeOrder: protectedProcedure
    .input(placeOrderSchema)
    .mutation(({ ctx, input: { standId, ticketCode, items } }) => {
      if (!isValidTicket(ticketCode)) {
        throw new TRPCError({ code: "BAD_REQUEST" });
      }

      return db.transaction(async (tx) => {
        // The lock holds off closing or deleting the stand until we are done
        const stand = await findStand(tx, standId);
        if (!stand.isActive) {
          throw new TRPCError({ code: "PRECONDITION_FAILED" });
        }

        const menu = await menuItems(tx, standId).all();
        // Names and prices come from the menu, never from the browser
        const lines = items.map(({ menuItemId, quantity }) => {
          const item = menu.find((row) => row.id === menuItemId);
          if (!item) throw new TRPCError({ code: "CONFLICT" });

          return {
            menuItemId: item.id,
            name: item.name,
            priceCents: item.priceCents,
            quantity,
          };
        });

        const order = await tx.orm.public.Order.create({
          standId,
          userId: ctx.user.id,
          ticketCode,
          totalCents: totalCents(lines),
        });
        for (const line of lines) {
          await tx.orm.public.OrderItem.create({ orderId: order.id, ...line });
        }

        return { id: order.id };
      });
    }),

  orders: protectedProcedure.query(async ({ ctx }) => {
    const orders = await db.orm.public.Order.where({ userId: ctx.user.id })
      .include("stand")
      .include("items")
      .orderBy((order) => order.createdAt.desc())
      .all();

    return orders.map((order) => ({
      id: order.id,
      standName: order.stand?.name ?? "",
      status: order.status,
      totalCents: order.totalCents,
      createdAt: order.createdAt,
      items: order.items.map(({ id, name, quantity }) => ({
        id,
        name,
        quantity,
      })),
    }));
  }),

  order: protectedProcedure
    .input(z.object({ orderId: idSchema }))
    .query(async ({ ctx, input: { orderId } }) => {
      // Filtered by user, so nobody can read another person's order
      const order = await db.orm.public.Order.where({
        id: orderId,
        userId: ctx.user.id,
      })
        .include("stand")
        .include("items", (items) => items.include("menuItem"))
        .first();
      if (!order) throw new TRPCError({ code: "NOT_FOUND" });

      return {
        id: order.id,
        standName: order.stand?.name ?? "",
        status: order.status,
        ticketCode: order.ticketCode,
        totalCents: order.totalCents,
        createdAt: order.createdAt,
        items: order.items.map((item) => ({
          id: item.id,
          name: item.name,
          quantity: item.quantity,
          priceCents: item.priceCents,
          // Removed menu items are only archived, so the picture is still there
          image: item.menuItem?.image as FoodImage,
        })),
      };
    }),
});
