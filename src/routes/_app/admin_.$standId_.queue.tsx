import { useQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod";

import {
  Breadcrumb,
  BreadcrumbLink,
  BreadcrumbPage,
} from "@/components/custom/PageHeader";
import { Typography } from "@/components/custom/Typography";
import { OrderQueue } from "@/components/queue/OrderQueue";
import { requirePage } from "@/helper/requireRole";
import { useTRPC } from "@/helper/trpc";
import { ORDER_STATUSES } from "@/server/orders/orderStatus";

const searchSchema = z.looseObject({
  tab: z.enum(ORDER_STATUSES).optional().catch(undefined),
});

/** An admin's view of any stand's orders */
export const Route = createFileRoute("/_app/admin_/$standId_/queue")({
  params: {
    parse: ({ standId }) => ({
      standId: z.coerce.number().int().positive().catch(0).parse(standId),
    }),
  },
  validateSearch: searchSchema,
  beforeLoad: ({ context, params }) => {
    requirePage(context.viewer, "/admin");
    if (!params.standId) throw notFound();
  },
  component: AdminQueuePage,
});

function AdminQueuePage() {
  const { standId } = Route.useParams();
  const { tab = "pending" } = Route.useSearch();
  const trpc = useTRPC();
  const stand = useQuery(trpc.stand.get.queryOptions({ standId }));

  return (
    <OrderQueue
      key={standId}
      standId={standId}
      tab={tab}
      breadcrumb={
        <Breadcrumb label="pages.manage.breadcrumb">
          <BreadcrumbLink key="stands" to="/admin">
            <Typography text="pages.manage.back" />
          </BreadcrumbLink>
          <BreadcrumbLink key="stand" to="/admin/$standId" params={{ standId }}>
            {stand.data?.name ?? standId}
          </BreadcrumbLink>
          <BreadcrumbPage key="queue">
            <Typography text="components.nav.queue" />
          </BreadcrumbPage>
        </Breadcrumb>
      }
    />
  );
}
