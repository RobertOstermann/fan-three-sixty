/**
 * Who a person is and what they are viewing as. Pure rules, shared by the
 * server (which enforces them) and the browser (which only displays them).
 */

export type Role = "admin" | "owner" | "staff" | "customer";

/** A role, plus the stand it applies to for owners and staff. */
export type View =
  { role: "admin" | "customer" } | { role: "owner" | "staff"; standId: number };

/** The cookie holding the chosen view */
export const VIEW_COOKIE = "view_as";

export const viewKey = (view: View) =>
  "standId" in view ? `${view.role}:${view.standId}` : view.role;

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
 * Every view a person may use: their own, then the lower ones.
 *
 * @param own - Their highest role.
 * @param ownedStandIds - Stands that have an owner, which admins can imitate.
 */
export function getViewOptions(own: View, ownedStandIds: number[] = []) {
  const options: View[] = [own];

  if (own.role === "admin") {
    for (const standId of ownedStandIds) {
      options.push({ role: "owner", standId }, { role: "staff", standId });
    }
  }
  if (own.role === "owner") {
    options.push({ role: "staff", standId: own.standId });
  }
  if (own.role !== "customer") options.push({ role: "customer" });

  return options;
}

/**
 * The view a request acts as. Anything not in `options`, such as a forged or
 * stale cookie, falls back to the person's own role.
 */
export function resolveView(options: View[], requested: string | undefined) {
  const [own] = options as [View, ...View[]];

  return options.find((option) => viewKey(option) === requested) ?? own;
}
