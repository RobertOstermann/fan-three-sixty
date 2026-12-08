import { createFileRoute, notFound } from "@tanstack/react-router";

import { NotFoundComponent } from "@/router/components/NotFoundComponent";
import { AppLayout } from "@/router/routes/-components/layout/AppLayout";

/**
 * Every address with no page of its own. A route, rather than only the root's
 * `notFoundComponent`, so that signed-in people keep the sidebar.
 */
export const Route = createFileRoute("/$")({
  beforeLoad: async ({ context }) => {
    const { viewer } = await context.queryClient
      .query(context.trpc.me.queryOptions())
      // Without an answer, the plain page will do
      .catch(() => ({ viewer: null }));

    return { viewer };
  },
  // Thrown, so the response is still a 404
  loader: () => {
    throw notFound();
  },
  notFoundComponent: MissingPage,
});

function MissingPage() {
  const { viewer } = Route.useRouteContext();

  if (!viewer) return <NotFoundComponent fullScreen />;

  return (
    <AppLayout viewer={viewer}>
      <NotFoundComponent />
    </AppLayout>
  );
}
