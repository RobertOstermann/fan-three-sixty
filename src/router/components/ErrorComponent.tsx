import type { ErrorComponentProps } from "@tanstack/react-router";
import { useRouter } from "@tanstack/react-router";

import { LoadError } from "@/components/custom/LoadError";

/** A page that failed to load or crashed, in place of the router's default. */
export function ErrorComponent({ reset }: ErrorComponentProps) {
  const router = useRouter();

  return (
    <div className="flex flex-1 flex-col items-center justify-center">
      <LoadError
        onRetry={() => {
          reset();
          // Runs the route guards and loaders again
          void router.invalidate();
        }}
      />
    </div>
  );
}
