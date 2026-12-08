import { z } from "zod";

import { ORDER_STATUSES } from "@/server/orders/orderStatus";

/** A queue page's URL state */
export const queueSearchSchema = z.looseObject({
  tab: z.enum(ORDER_STATUSES).optional().catch(undefined),
  /** The order open in the sheet */
  order: z.number().int().positive().optional().catch(undefined),
});
