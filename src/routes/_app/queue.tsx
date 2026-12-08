import { createFileRoute } from "@tanstack/react-router";

import { WorkInProgress } from "@/components/custom/WorkInProgress";
import { requirePage } from "@/helper/requireRole";

export const Route = createFileRoute("/_app/queue")({
  beforeLoad: ({ context }) => requirePage(context.viewer, "/queue"),
  component: QueuePage,
});

function QueuePage() {
  return <WorkInProgress page="queue" />;
}
