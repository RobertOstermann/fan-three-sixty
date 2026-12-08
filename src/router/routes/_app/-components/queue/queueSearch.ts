import { z } from "zod";

import { OPEN_STATUSES } from "@/server/orders/orderStatus";

/** A queue page's URL state */
export const queueSearchSchema = z.looseObject({
  tab: z.enum(OPEN_STATUSES).optional().catch(undefined),
  /** Shows the completed orders instead of the board */
  completed: z.boolean().optional().catch(undefined),
  /** The order open in the sheet */
  order: z.number().int().positive().optional().catch(undefined),
});
