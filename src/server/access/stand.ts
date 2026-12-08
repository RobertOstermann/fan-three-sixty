import { TRPCError } from "@trpc/server";

import type { View } from "./roles";

/**
 * Throws unless the view may act on a stand.
 *
 * @param view - The view the request acts as.
 * @param standId - The stand being read or changed.
 * @param minimum - `"staff"` also lets owners through. Admins always pass.
 */
export function requireStandAccess(
  view: View,
  standId: number,
  minimum: "owner" | "staff",
) {
  if (view.role === "admin") return;

  const isAllowed =
    "standId" in view &&
    view.standId === standId &&
    (minimum === "staff" || view.role === "owner");

  if (!isAllowed) throw new TRPCError({ code: "FORBIDDEN" });
}
