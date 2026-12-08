import { z } from "zod";

import { idSchema } from "@/server/ids";

export const MAX_QUANTITY = 20;

/** How many of one item a line can have */
export const quantitySchema = z.number().int().min(1).max(MAX_QUANTITY);

/** The items of an order, each at most once. No prices: the server sets those */
export const orderLinesSchema = z
  .array(z.object({ menuItemId: idSchema, quantity: quantitySchema }))
  .min(1)
  .max(50)
  .refine(
    (lines) =>
      new Set(lines.map((line) => line.menuItemId)).size === lines.length,
  );

/** An order as sent to the server */
export const placeOrderSchema = z.object({
  standId: idSchema,
  items: orderLinesSchema,
});
