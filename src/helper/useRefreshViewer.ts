import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";

import { useTRPC } from "@/helper/trpc";

/**
 * Reloads who the person is, for after a change to roles or stand names, which
 * the sidebar and route guards show.
 */
export function useRefreshViewer() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const router = useRouter();

  return async () => {
    await queryClient.refetchQueries({ queryKey: trpc.me.queryKey() });
    await router.invalidate();
  };
}
