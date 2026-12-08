import { createFileRoute } from "@tanstack/react-router";

import { StandManager } from "@/router/routes/_user/-components/stand/StandManager";
import { standSearchSchema } from "@/router/routes/_user/-components/stand/standSearch";
import { requirePage } from "@/router/utils/requireRole";
import { pageHead } from "@/router/utils/seo";

export const Route = createFileRoute("/_user/manage")({
  validateSearch: standSearchSchema,
  beforeLoad: ({ context }) => requirePage(context.viewer, "/manage"),
  head: pageHead("components.nav.manage"),
  component: ManagePage,
});

function ManagePage() {
  const { viewer } = Route.useRouteContext();
  const search = Route.useSearch();

  // The guard above lets only owners in, and they always have a stand
  if (!("standId" in viewer.view)) return null;

  return <StandManager standId={viewer.view.standId} search={search} />;
}
