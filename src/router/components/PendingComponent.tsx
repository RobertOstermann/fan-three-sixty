import { LoadingSpinner } from "@/components/custom/LoadingSpinner";
import { Typography } from "@/components/custom/Typography";

/** Shown when a page's route guard is slow, such as on a cold start. */
export function PendingComponent() {
  return (
    <div
      role="status"
      className="flex min-h-48 flex-1 items-center justify-center"
    >
      <LoadingSpinner className="size-8 text-muted-foreground" />
      <Typography className="sr-only" text="components.loading" />
    </div>
  );
}
