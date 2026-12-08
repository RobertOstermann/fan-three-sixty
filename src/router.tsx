import "@/i18n";

import type { PropsWithChildren } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { setupRouterSsrQueryIntegration } from "@tanstack/react-router-ssr-query";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";

import { NotFound } from "@/components/custom/NotFound";
import { RouteError } from "@/components/custom/RouteError";
import { RoutePending } from "@/components/custom/RoutePending";
import { createQueryClient } from "@/helper/tanstack/tanstackQuery";
import { createClient, TRPCProvider } from "@/helper/trpc";
import { routeTree } from "@/routeTree.gen";

export function getRouter() {
  const queryClient = createQueryClient();
  const trpcClient = createClient();
  const trpc = createTRPCOptionsProxy({ client: trpcClient, queryClient });

  const router = createRouter({
    routeTree,
    context: { queryClient, trpc },
    defaultPreload: "intent",
    scrollRestoration: true,
    // Missing pages and records below the root, such as inside the sidebar
    defaultNotFoundComponent: () => <NotFound />,
    defaultErrorComponent: RouteError,
    defaultPendingComponent: RoutePending,
    Wrap: (props: PropsWithChildren) => (
      <QueryClientProvider client={queryClient}>
        <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
          {props.children}
        </TRPCProvider>
      </QueryClientProvider>
    ),
  });

  setupRouterSsrQueryIntegration({
    router,
    queryClient,
    wrapQueryClient: false,
  });

  return router;
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
