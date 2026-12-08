import { noop } from "@tanstack/react-query";
import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import type { inferRouterOutputs } from "@trpc/server";
import { ms } from "convert";

import { AppLayout } from "@/router/routes/_app/-components/layout/AppLayout";

import type { AppRouter } from "@/server/trpc/router";

export type Viewer = NonNullable<inferRouterOutputs<AppRouter>["me"]["viewer"]>;

/** Every signed-in page: requires a session and shows the sidebar. */
export const Route = createFileRoute("/_app")({
  beforeLoad: async ({ context }) => {
    // This runs on every URL change, such as opening a sheet, so it must not
    // wait for the server again: use what is known and refresh it behind
    const options = context.trpc.me.queryOptions();
    const cached = context.queryClient.getQueryData(options.queryKey);
    if (cached) {
      void context.queryClient
        .query({ ...options, staleTime: ms("30s") })
        .catch(noop);
    }
    const { viewer } =
      cached ?? (await context.queryClient.query({ ...options, staleTime: 0 }));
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
