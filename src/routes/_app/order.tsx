import { createFileRoute } from "@tanstack/react-router";

import { WorkInProgress } from "@/components/custom/WorkInProgress";
import { requirePage } from "@/helper/requireRole";

export const Route = createFileRoute("/_app/order")({
  beforeLoad: ({ context }) => requirePage(context.viewer, "/order"),
  component: OrderPage,
});

function OrderPage() {
  return <WorkInProgress page="order" />;
}
