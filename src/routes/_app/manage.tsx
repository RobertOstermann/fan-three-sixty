import { createFileRoute } from "@tanstack/react-router";

import { requirePage } from "@/helper/requireRole";
import { StandManager } from "@/routes/_app/-components/stand/StandManager";
import { standSearchSchema } from "@/routes/_app/-components/stand/standSearch";

export const Route = createFileRoute("/_app/manage")({
  validateSearch: standSearchSchema,
  beforeLoad: ({ context }) => requirePage(context.viewer, "/manage"),
  component: ManagePage,
});

function ManagePage() {
  const { viewer } = Route.useRouteContext();
  const search = Route.useSearch();

  // The guard above lets only owners in, and they always have a stand
  if (!("standId" in viewer.view)) return null;

  return <StandManager standId={viewer.view.standId} search={search} />;
}
