import { redirect } from "@tanstack/react-router";

import type { Viewer } from "@/router/routes/_user/+layout";

import { ROLE_PAGES } from "@/helper/view";

/** A route guard: sends people whose view lacks this page back home. */
export function requirePage(viewer: Viewer, page: string) {
  const pages: readonly string[] = ROLE_PAGES[viewer.view.role];

  if (!pages.includes(page)) throw redirect({ to: "/" });
}
