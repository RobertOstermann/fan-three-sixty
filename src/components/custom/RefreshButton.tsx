import { cn } from "cn";
import { RefreshCw } from "lucide-react";

import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import { tKey } from "@/i18n/constants";
import { useToasts } from "@/store/local/toast/useToasts";

type Props = {
  isFetching: boolean;
  /**
   * Loads the data again. `isError` means the data already on screen may be out
   * of date, which a toast then says.
   */
  refetch: () => Promise<{ isError: boolean }>;
};

/** Checks again for news, since nothing updates on its own */
export function RefreshButton(props: Props) {
  const { isFetching, refetch } = props;

  const toasts = useToasts();

  const refresh = async () => {
    const { isError } = await refetch();
    if (isError) toasts.queue({ text: tKey("components.refresh_error") });
  };

  return (
    <Button
      variant="outline"
      disabled={isFetching}
      onClick={() => void refresh()}
    >
      <RefreshCw className={cn(isFetching && "animate-spin")} />
      <Typography text="components.refresh" />
    </Button>
  );
}
