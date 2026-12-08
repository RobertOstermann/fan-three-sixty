import { createFileRoute } from "@tanstack/react-router";

import { OrderQueue } from "@/router/routes/_user/-components/queue/OrderQueue";
import { queueSearchSchema } from "@/router/routes/_user/-components/queue/queueSearch";
import { requirePage } from "@/router/utils/requireRole";
import { pageHead } from "@/router/utils/seo";

export const Route = createFileRoute("/_user/queue")({
  validateSearch: queueSearchSchema,
  beforeLoad: ({ context }) => requirePage(context.viewer, "/queue"),
  head: pageHead("components.nav.queue"),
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
