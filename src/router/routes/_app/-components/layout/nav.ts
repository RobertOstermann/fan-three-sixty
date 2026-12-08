import {
  ClipboardList,
  ShoppingBag,
  Store,
  UserPen,
  Users,
  UtensilsCrossed,
  VenetianMask,
} from "lucide-react";

/** How each signed-in page shows in the sidebar and search */
export const NAV_ITEMS = {
  "/admin": { label: "components.nav.admin", Icon: Store },
  "/admin/users": { label: "components.nav.users", Icon: Users },
  "/manage": { label: "components.nav.manage", Icon: UtensilsCrossed },
  "/queue": { label: "components.nav.queue", Icon: ClipboardList },
  "/order": { label: "components.nav.order", Icon: ShoppingBag },
  "/profile": { label: "components.nav.profile", Icon: UserPen },
  "/impersonate": { label: "components.impersonate.title", Icon: VenetianMask },
} as const;

/** The sidebar page a path belongs to: itself, or the page it sits under */
export function getNavPage(pathname: string) {
  const pages = Object.keys(NAV_ITEMS) as (keyof typeof NAV_ITEMS)[];

  return (
    pages.find((page) => pathname === page) ??
    pages.find((page) => pathname.startsWith(`${page}/`))
  );
}
