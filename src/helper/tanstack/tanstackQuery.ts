import type { InvalidateQueryFilters } from "@tanstack/react-query";
import {
  defaultShouldDehydrateQuery,
  MutationCache,
  QueryCache,
  QueryClient,
} from "@tanstack/react-query";
import { ms } from "convert";
import superjson from "superjson";

import { Logger } from "@/helper/logger";

/**
 * Creates the query client. The server needs one per request, so that one
 * user's data is never served to another.
 */
export function createQueryClient() {
  /** Waiting for the next flush; `"all"` once any mutation asks for every query. */
  let pending: InvalidateQueryFilters[] | "all" = [];
  let timer: ReturnType<typeof setTimeout> | undefined;

  const flush = () => {
    const filtersList = pending;
    pending = [];
    timer = undefined;

    if (filtersList === "all") {
      void queryClient.invalidateQueries();
      return;
    }

    for (const filters of filtersList) {
      void queryClient.invalidateQueries(filters);
    }
  };

  const queryClient: QueryClient = new QueryClient({
    defaultOptions: {
      queries: {
        gcTime: ms("1h"),
        staleTime: ms("15min"),
        retry: 0,
      },
      dehydrate: {
        serializeData: superjson.serialize,
        shouldDehydrateQuery: (query) =>
          defaultShouldDehydrateQuery(query) ||
          query.state.status === "pending",
      },
      hydrate: { deserializeData: superjson.deserialize },
    },
    queryCache: new QueryCache({
      onError: (error) => Logger.log("Query Error", error),
    }),
    mutationCache: new MutationCache({
      onError: (error) => Logger.log("Mutation error", error),
      // Mutations that succeed within the same 0.5 s window share one flush
      onSuccess: (_data, _variables, _context, mutation) => {
        const invalidate = mutation.meta?.invalidate;
        // Invalidate by default, but each mutation can disable invalidation
        if (invalidate === false) return;

        if (!invalidate) {
          pending = "all";
        } else if (pending !== "all") {
          pending.push(invalidate);
        }

        timer ??= setTimeout(flush, ms("0.5s"));
      },
    }),
  });

  return queryClient;
}
