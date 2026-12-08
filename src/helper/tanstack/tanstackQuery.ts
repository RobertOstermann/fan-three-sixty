import type {
  DefaultError,
  InvalidateQueryFilters,
  MutationStatus,
  QueryExecuteOptions,
  QueryKey,
} from "@tanstack/react-query";
import {
  defaultShouldDehydrateQuery,
  MutationCache,
  noop,
  QueryCache,
  QueryClient,
  skipToken,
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

export class TanstackQuery {
  /**
   * `ensureQueryData` is an asynchronous function that can be used to get an
   * existing query's cached data. If the query does not exist,
   * `queryClient.fetchQuery` will be called and its results returned.
   */
  static async ensureQueryData<
    TQueryFnData,
    TError = DefaultError,
    TData = TQueryFnData,
    TQueryData = TQueryFnData,
    TQueryKey extends QueryKey = QueryKey,
  >(
    queryClient: QueryClient,
    queryOptions: QueryExecuteOptions<
      TQueryFnData,
      TError,
      TData,
      TQueryData,
      TQueryKey
    >,
  ): Promise<TData | undefined> {
    if (queryOptions.queryFn !== skipToken) {
      try {
        return await queryClient.query({
          staleTime: "static",
          ...queryOptions,
        });
      } catch (error) {
        Logger.log("TanstackQuery", "ensureQueryData", { error });
        return undefined;
      }
    }
  }

  /**
   * `fetchQuery` is an asynchronous method that can be used to fetch and cache
   * a query. It will either resolve with the data or return undefined.
   *
   * Use the `prefetchQuery` method if you just want to fetch a query without
   * needing the result. If the query exists and the data is not invalidated or
   * older than the given `staleTime`, then the data from the cache will be
   * returned. Otherwise it will try to fetch the latest data.
   *
   * Pass `{ throwOnError: true }` when callers need to classify the failure
   * (e.g. auth rejection vs network flake) instead of swallowing it.
   */
  static async fetchQuery<
    TQueryFnData,
    TError = DefaultError,
    TData = TQueryFnData,
    TQueryData = TQueryFnData,
    TQueryKey extends QueryKey = QueryKey,
  >(
    queryClient: QueryClient,
    queryOptions: QueryExecuteOptions<
      TQueryFnData,
      TError,
      TData,
      TQueryData,
      TQueryKey
    >,
    options?: { throwOnError?: boolean },
  ): Promise<TData | undefined> {
    try {
      if (queryOptions.queryFn !== skipToken) {
        return await queryClient.query(queryOptions);
      }
    } catch (error) {
      Logger.log("TanstackQuery", "fetchQuery", { error });
      if (options?.throwOnError) {
        throw error;
      }
      return undefined;
    }
  }

  /**
   * `prefetchQuery` is an asynchronous method that can be used to prefetch a
   * query before it is needed or rendered with useQuery and friends. The method
   * works the same as `fetchQuery` except that it will not throw or return any
   * data.
   */
  static async prefetchQuery<
    TQueryFnData,
    TError = DefaultError,
    TData = TQueryFnData,
    TQueryData = TQueryFnData,
    TQueryKey extends QueryKey = QueryKey,
  >(
    queryClient: QueryClient,
    queryOptions: QueryExecuteOptions<
      TQueryFnData,
      TError,
      TData,
      TQueryData,
      TQueryKey
    >,
  ): Promise<void> {
    if (queryOptions.queryFn === skipToken) return;

    void queryClient.query(queryOptions).catch(noop);
  }

  /**
   * Returns the combined status of multiple mutations.
   *
   * - Returns `"pending"` if any mutation is pending.
   * - Returns `"error"` if any mutation has errored.
   * - Returns `"success"` if any mutation has succeeded, unless
   *   `options.ignoreSuccess` is set.
   * - Returns `"idle"` otherwise.
   *
   * @param mutations - Array of TanStack Query mutations.
   * @param options.ignoreSuccess - Returns `"idle"` instead of `"success"`, for
   *   a form whose saves run in a chain and that moves on or closes once
   *   saved.
   *
   * @returns The combined `MutationStatus` of the provided mutations.
   */
  static getMutationsStatus(
    mutations: { status: MutationStatus }[],
    options?: { ignoreSuccess?: boolean },
  ): MutationStatus {
    if (mutations.some((m) => m.status === "pending")) return "pending";
    if (mutations.some((m) => m.status === "error")) return "error";
    if (
      !options?.ignoreSuccess &&
      mutations.some((m) => m.status === "success")
    ) {
      return "success";
    }

    return "idle";
  }

  /**
   * Resolves to a mutation's result, or `undefined` once it failed. For
   * mutations that show their own error toast, so a chain of saves can stop at
   * the first failure without handling it.
   *
   * @param promise - The promise from `mutateAsync`.
   */
  static settle<T>(promise: Promise<T>): Promise<T | undefined> {
    return promise.then(
      (result) => result,
      () => undefined,
    );
  }
}
