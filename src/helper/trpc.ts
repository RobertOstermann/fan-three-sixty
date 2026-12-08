import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import {
  createTRPCClient,
  httpBatchLink,
  unstable_localLink,
} from "@trpc/client";
import { createTRPCContext } from "@trpc/tanstack-react-query";
import superjson from "superjson";

import type { AppRouter } from "@/server/trpc/router";
import { appRouter } from "@/server/trpc/router";
import { createContext } from "@/server/trpc/trpc";

/** Calls the router in-process during SSR, and over HTTP in the browser. */
const getLink = createIsomorphicFn()
  .server(() =>
    unstable_localLink({
      router: appRouter,
      transformer: superjson,
      createContext: async () => createContext(getRequest(), new Headers()),
    }),
  )
  .client(() =>
    httpBatchLink<AppRouter>({ url: "/api/trpc", transformer: superjson }),
  );

export const createClient = () =>
  createTRPCClient<AppRouter>({ links: [getLink()] });

export const { TRPCProvider, useTRPC } = createTRPCContext<AppRouter>();
