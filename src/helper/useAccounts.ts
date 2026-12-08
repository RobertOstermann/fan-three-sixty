import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import { useTRPC } from "@/helper/trpc";
import { switchView } from "@/helper/view";
import { tKey } from "@/i18n/constants";
import { useToasts } from "@/store/local/toast/useToasts";

/** The accounts signed in on this browser, and how to change between them. */
export function useAccounts() {
  const trpc = useTRPC();
  const navigate = useNavigate();
  const toasts = useToasts();

  const list = useQuery(
    trpc.accounts.list.queryOptions(undefined, { staleTime: 0 }),
  );
  const remember = useMutation(
    trpc.accounts.remember.mutationOptions({ meta: { invalidate: false } }),
  );
  const change = useMutation(
    trpc.accounts.switch.mutationOptions({
      meta: { invalidate: false },
      // Reloads, so nothing cached for the previous account survives
      onSuccess: () => switchView(undefined),
      onError: () => {
        void list.refetch();
        toasts.queue({ text: tKey("components.accounts.switch_error") });
      },
    }),
  );

  return {
    accounts: list.data ?? [],
    switchTo: (userId: string) => change.mutate({ userId }),
    /** Keeps the current account, then goes to sign in as another */
    add: () =>
      remember.mutate(undefined, {
        onSuccess: () => void navigate({ to: "/sign-in" }),
        onError: () =>
          toasts.queue({ text: tKey("components.accounts.switch_error") }),
      }),
  };
}
