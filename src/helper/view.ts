import type { Role } from "@/server/access/roles";
import { VIEW_COOKIE } from "@/server/access/roles";

/** The pages each role can open, the first being where it lands. */
export const ROLE_PAGES = {
  admin: ["/admin", "/admin/users"],
  owner: ["/manage", "/queue"],
  staff: ["/queue"],
  customer: ["/order"],
} as const satisfies Record<Role, readonly string[]>;

/**
 * Switches the view and reloads, so nothing cached for the old role survives.
 * The server checks the cookie, so editing it grants nothing.
 */
export function switchView(key: string | undefined) {
  const maxAge = key ? "" : "; max-age=0";

  document.cookie = `${VIEW_COOKIE}=${encodeURIComponent(key ?? "")}; path=/; samesite=lax${maxAge}`;
  window.location.assign("/");
}
