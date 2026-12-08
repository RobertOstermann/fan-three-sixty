/**
 * Who a person is and whom they may view the app as. Pure rules, shared by the
 * server (which enforces them) and the browser (which only displays them).
 */

export type Role = "admin" | "owner" | "staff" | "customer";

/** A role, plus the stand it applies to for owners and staff. */
export type View =
  { role: "admin" | "customer" } | { role: "owner" | "staff"; standId: number };

/** The cookie holding the id of the person being viewed as */
export const VIEW_COOKIE = "view_as";

/** A person's highest role. */
export function getOwnView(
  isAdmin: boolean,
  membership: { role: "owner" | "staff"; standId: number } | null,
): View {
  if (isAdmin) return { role: "admin" };
  if (membership) {
    return { role: membership.role, standId: membership.standId };
  }

  return { role: "customer" };
}

/**
 * Whether someone may use the app as another person: admins as anyone but an
 * admin, owners as their stand's staff.
 */
export function canViewAs(actor: View, target: View) {
  if (actor.role === "admin") return target.role !== "admin";

  return (
    actor.role === "owner" &&
    target.role === "staff" &&
    target.standId === actor.standId
  );
}
