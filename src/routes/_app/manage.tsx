import { createFileRoute } from "@tanstack/react-router";

import { WorkInProgress } from "@/components/custom/WorkInProgress";
import { requirePage } from "@/helper/requireRole";

export const Route = createFileRoute("/_app/manage")({
  beforeLoad: ({ context }) => requirePage(context.viewer, "/manage"),
  component: ManagePage,
});

function ManagePage() {
  return <WorkInProgress page="manage" />;
}
