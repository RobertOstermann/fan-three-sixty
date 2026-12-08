import { cn } from "cn";
import { RefreshCw } from "lucide-react";

import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import { tKey } from "@/i18n/constants";
import { useToasts } from "@/store/local/toast/useToasts";

type Props = {
  isFetching: boolean;
  refetch: () => Promise<{ isError: boolean }>;
};

/** Checks again for a new status, since nothing updates on its own */
export function RefreshButton(props: Props) {
  const { isFetching, refetch } = props;

  const toasts = useToasts();

  const refresh = async () => {
    const { isError } = await refetch();
    // The last known status stays on screen, so say it may be out of date
    if (isError) toasts.queue({ text: tKey("components.refresh_error") });
  };

  return (
    <Button
      variant="outline"
      disabled={isFetching}
      onClick={() => void refresh()}
    >
      <RefreshCw className={cn(isFetching && "animate-spin")} />
      <Typography text="pages.queue.refresh" />
    </Button>
  );
}
