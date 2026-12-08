import {
  ClipboardList,
  ShoppingBag,
  Store,
  UtensilsCrossed,
} from "lucide-react";

/** How each signed-in page shows in the sidebar and search */
export const NAV_ITEMS = {
  "/admin": { label: "components.nav.admin", Icon: Store },
  "/manage": { label: "components.nav.manage", Icon: UtensilsCrossed },
  "/queue": { label: "components.nav.queue", Icon: ClipboardList },
  "/order": { label: "components.nav.order", Icon: ShoppingBag },
} as const;
