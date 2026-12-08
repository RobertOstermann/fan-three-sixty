import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { placeOrderSchema } from "@/server/orders/orderSchema";
import { isValidTicket } from "@/server/orders/tickets";
import { db } from "@/server/prisma/db";
import { findStand } from "@/server/stands/findStand";
import type { FoodImage } from "@/server/stands/foodImages";
import { protectedProcedure, router } from "./trpc";

const id = z.number().int().positive();

/** The customer's own orders shown, newest first */
const ORDER_LIMIT = 10;

/**
 * Nothing marks an order as picked up, so a ready one stays current for about
 * the length of an event
 */
const READY_FOR_MS = 3 * 60 * 60 * 1000;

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
    .input(z.object({ standId: id }))
    .query(async ({ input: { standId } }) => {
      const stand = await db.orm.public.Stand.first({ id: standId });
      if (!stand || stand.deletedAt || !stand.isActive) {
        throw new TRPCError({ code: "NOT_FOUND" });
      }

      const items = await db.orm.public.MenuItem.where({ standId })
        .where((item) => item.deletedAt.isNull())
        .orderBy((item) => item.name.asc())
        .all();

      return {
        name: stand.name,
        items: items.map((item) => ({
          id: item.id,
          name: item.name,
          priceCents: item.priceCents,
          image: item.image as FoodImage,
        })),
      };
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

        const menu = await tx.orm.public.MenuItem.where({ standId })
          .where((item) => item.deletedAt.isNull())
          .all();
        // Names and prices come from the menu, never from the browser
        const lines = items.map(({ itemId, quantity }) => {
          const item = menu.find((row) => row.id === itemId);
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
          totalCents: lines.reduce(
            (total, line) => total + line.priceCents * line.quantity,
            0,
          ),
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
      .limit(ORDER_LIMIT)
      .all();

    return orders.map((order) => ({
      id: order.id,
      standName: order.stand?.name ?? "",
      status: order.status,
      totalCents: order.totalCents,
      createdAt: order.createdAt,
      isCurrent:
        order.status !== "completed" ||
        Date.now() - order.createdAt.getTime() < READY_FOR_MS,
      items: order.items.map(({ id, name, quantity }) => ({
        id,
        name,
        quantity,
      })),
    }));
  }),

  order: protectedProcedure
    .input(z.object({ orderId: id }))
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
