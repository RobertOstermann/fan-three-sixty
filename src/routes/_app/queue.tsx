import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { OrderQueue } from "@/components/queue/OrderQueue";
import { requirePage } from "@/helper/requireRole";
import { ORDER_STATUSES } from "@/server/orders/orderStatus";

const searchSchema = z.looseObject({
  tab: z.enum(ORDER_STATUSES).optional().catch(undefined),
});

export const Route = createFileRoute("/_app/queue")({
  validateSearch: searchSchema,
  beforeLoad: ({ context }) => requirePage(context.viewer, "/queue"),
  component: QueuePage,
});

function QueuePage() {
  const { viewer } = Route.useRouteContext();
  const { tab = "pending" } = Route.useSearch();

  // The guard above lets only owners and staff in, and they have a stand
  if (!("standId" in viewer.view)) return null;

  return <OrderQueue standId={viewer.view.standId} tab={tab} />;
}
