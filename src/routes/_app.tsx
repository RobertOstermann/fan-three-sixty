import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import type { inferRouterOutputs } from "@trpc/server";

import { AppLayout } from "@/components/layout/AppLayout";
import type { AppRouter } from "@/server/trpc/router";

export type Viewer = NonNullable<inferRouterOutputs<AppRouter>["me"]>;

/** Every signed-in page: requires a session and shows the sidebar. */
export const Route = createFileRoute("/_app")({
  beforeLoad: async ({ context }) => {
    const viewer = await context.queryClient.query(
      context.trpc.me.queryOptions(undefined, { staleTime: 0 }),
    );
    if (!viewer) throw redirect({ to: "/sign-in" });

    return { viewer };
  },
  component: SignedInLayout,
});

function SignedInLayout() {
  const { viewer } = Route.useRouteContext();

  return (
    <AppLayout viewer={viewer}>
      <Outlet />
    </AppLayout>
  );
}
