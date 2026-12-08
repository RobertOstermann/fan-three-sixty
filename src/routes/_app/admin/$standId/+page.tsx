import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ClipboardList } from "lucide-react";
import { z } from "zod";

import {
  Breadcrumb,
  BreadcrumbLink,
  BreadcrumbPage,
} from "@/components/custom/PageHeader";
import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import { requirePage } from "@/helper/requireRole";
import { useTRPC } from "@/helper/trpc";
import { StandManager } from "@/routes/_app/-components/stand/StandManager";
import { standSearchSchema } from "@/routes/_app/-components/stand/standSearch";

/** An admin's way into any stand, including one without an owner. */
export const Route = createFileRoute("/_app/admin/$standId/")({
  params: {
    parse: ({ standId }) => ({
      standId: z.coerce.number().int().positive().catch(0).parse(standId),
    }),
  },
  validateSearch: standSearchSchema,
  beforeLoad: ({ context, params }) => {
    requirePage(context.viewer, "/admin");
    if (!params.standId) throw notFound();
  },
  component: AdminStandPage,
});

function AdminStandPage() {
  const { standId } = Route.useParams();
  const search = Route.useSearch();
  const trpc = useTRPC();
  const stand = useQuery(trpc.stand.get.queryOptions({ standId }));

  return (
    <StandManager
      key={standId}
      standId={standId}
      search={search}
      showOwner
      actions={
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link to="/admin/$standId/queue" params={{ standId }} />}
        >
          <ClipboardList />
          <Typography text="components.nav.queue" />
        </Button>
      }
      breadcrumb={
        <Breadcrumb label="pages.manage.breadcrumb">
          <BreadcrumbLink key="stands" to="/admin">
            <Typography text="pages.manage.back" />
          </BreadcrumbLink>
          <BreadcrumbPage key="stand">
            {stand.data?.name ?? standId}
          </BreadcrumbPage>
        </Breadcrumb>
      }
    />
  );
}
