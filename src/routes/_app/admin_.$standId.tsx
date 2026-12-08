import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod";

import { Breadcrumb, BreadcrumbLink } from "@/components/custom/PageHeader";
import { Typography } from "@/components/custom/Typography";
import { StandManager } from "@/components/stand/StandManager";
import { standSearchSchema } from "@/components/stand/standSearch";
import { requirePage } from "@/helper/requireRole";

/** An admin's way into any stand, including one without an owner. */
export const Route = createFileRoute("/_app/admin_/$standId")({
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

  return (
    <StandManager
      key={standId}
      standId={standId}
      search={search}
      breadcrumb={
        <Breadcrumb label="pages.manage.breadcrumb">
          <BreadcrumbLink key="stands" to="/admin">
            <Typography text="pages.manage.back" />
          </BreadcrumbLink>
        </Breadcrumb>
      }
    />
  );
}
