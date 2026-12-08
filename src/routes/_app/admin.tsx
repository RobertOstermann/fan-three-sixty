import { createFileRoute } from "@tanstack/react-router";

import { WorkInProgress } from "@/components/custom/WorkInProgress";
import { requirePage } from "@/helper/requireRole";

export const Route = createFileRoute("/_app/admin")({
  beforeLoad: ({ context }) => requirePage(context.viewer, "/admin"),
  component: AdminPage,
});

function AdminPage() {
  return <WorkInProgress page="admin" />;
}
