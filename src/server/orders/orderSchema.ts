import { z } from "zod";

import { tKey } from "@/i18n/constants";

export const MAX_QUANTITY = 20;

/** What the checkout form asks for */
export const checkoutSchema = z.object({
  ticketCode: z
    .string()
    .trim()
    .toUpperCase()
    .min(1, tKey("form.error.required"))
    .max(20, tKey("form.error.pattern")),
});

/** An order as sent to the server. No prices: the server sets those. */
export const placeOrderSchema = checkoutSchema.extend({
  standId: z.number().int().positive(),
  items: z
    .array(
      z.object({
        itemId: z.number().int().positive(),
        quantity: z.number().int().min(1).max(MAX_QUANTITY),
      }),
    )
    .min(1)
    .max(50)
    .refine(
      (items) => new Set(items.map((i) => i.itemId)).size === items.length,
    ),
});
