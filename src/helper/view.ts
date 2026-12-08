import type { Role } from "@/server/access/roles";
import { VIEW_COOKIE } from "@/server/access/roles";

/**
 * The pages each role can open, the first being where it lands. Everyone can
 * order for themselves.
 */
export const ROLE_PAGES = {
  admin: ["/admin", "/admin/users", "/order"],
  owner: ["/manage", "/queue", "/order"],
  staff: ["/queue", "/order"],
  customer: ["/order"],
} as const satisfies Record<Role, readonly string[]>;

/**
 * Views as a person, or as yourself without one, and reloads so nothing cached
 * for the previous person survives. The server checks the cookie, so editing it
 * grants nothing.
 */
export function switchView(userId: string | undefined) {
  const maxAge = userId ? "" : "; max-age=0";

  document.cookie = `${VIEW_COOKIE}=${encodeURIComponent(userId ?? "")}; path=/; samesite=lax${maxAge}`;
  window.location.assign("/");
}
