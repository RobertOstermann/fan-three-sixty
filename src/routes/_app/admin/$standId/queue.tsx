import { useQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod";

import { NotFound } from "@/components/custom/NotFound";
import {
  Breadcrumb,
  BreadcrumbLink,
  BreadcrumbPage,
} from "@/components/custom/PageHeader";
import { Typography } from "@/components/custom/Typography";
import { requirePage } from "@/helper/requireRole";
import { useTRPC } from "@/helper/trpc";
import { OrderQueue } from "@/routes/_app/-components/queue/OrderQueue";
import { queueSearchSchema } from "@/routes/_app/-components/queue/queueSearch";

/** An admin's view of any stand's orders */
export const Route = createFileRoute("/_app/admin/$standId/queue")({
  params: {
    parse: ({ standId }) => ({
      standId: z.coerce.number().int().positive().catch(0).parse(standId),
    }),
  },
  validateSearch: queueSearchSchema,
  beforeLoad: ({ context, params }) => {
    requirePage(context.viewer, "/admin");
    if (!params.standId) throw notFound();
  },
  component: AdminQueuePage,
});

function AdminQueuePage() {
  const { standId } = Route.useParams();
  const { tab = "pending", order } = Route.useSearch();
  const trpc = useTRPC();
  const stand = useQuery(trpc.stand.get.queryOptions({ standId }));

  if (stand.error?.data?.code === "NOT_FOUND") return <NotFound />;

  return (
    <OrderQueue
      key={standId}
      standId={standId}
      tab={tab}
      openOrderId={order}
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
