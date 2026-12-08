import { createFileRoute } from "@tanstack/react-router";

import { requirePage } from "@/helper/requireRole";
import { OrderQueue } from "@/routes/_app/-components/queue/OrderQueue";
import { queueSearchSchema } from "@/routes/_app/-components/queue/queueSearch";

export const Route = createFileRoute("/_app/queue")({
  validateSearch: queueSearchSchema,
  beforeLoad: ({ context }) => requirePage(context.viewer, "/queue"),
  component: QueuePage,
});

function QueuePage() {
  const { viewer } = Route.useRouteContext();
  const { tab = "pending", order, completed } = Route.useSearch();

  // The guard above lets only owners and staff in, and they have a stand
  if (!("standId" in viewer.view)) return null;

  return (
    <OrderQueue
      standId={viewer.view.standId}
      tab={tab}
      openOrderId={order}
      showCompleted={completed}
    />
  );
}
