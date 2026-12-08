import { useLocalStore } from "@/store/localStore";

/**
 * A hook to make creating and consuming toasts simpler.
 *
 * @returns An object containing properties related to toasts.
 */
export function useToasts() {
  const toast = useLocalStore((state) => state.toast);

  return toast;
}
