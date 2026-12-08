import { useQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";

import { StandManager } from "@/router/routes/_user/-components/stand/StandManager";
import { standSearchSchema } from "@/router/routes/_user/-components/stand/standSearch";
import { requirePage } from "@/router/utils/requireRole";
import { pageHead } from "@/router/utils/seo";

import {
  Breadcrumb,
  BreadcrumbLink,
  BreadcrumbPage,
} from "@/components/custom/PageHeader";
import { Typography } from "@/components/custom/Typography";
import { useTRPC } from "@/helper/trpc";
import { idParamSchema } from "@/server/ids";

/** An admin's way into any stand, including one without an owner. */
export const Route = createFileRoute("/_user/admin/$standId/")({
  params: {
    parse: ({ standId }) => ({
      standId: idParamSchema.parse(standId),
    }),
  },
  validateSearch: standSearchSchema,
  beforeLoad: ({ context, params }) => {
    requirePage(context.viewer, "/admin");
    if (!params.standId) throw notFound();
  },
  head: pageHead("components.nav.admin"),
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
      breadcrumb={
        <Breadcrumb label="components.breadcrumb.label">
          <BreadcrumbLink key="stands" to="/admin">
            <Typography text="components.breadcrumb.stands" />
          </BreadcrumbLink>
          <BreadcrumbPage key="stand">
            {stand.data?.name ?? standId}
          </BreadcrumbPage>
        </Breadcrumb>
      }
    />
  );
}
