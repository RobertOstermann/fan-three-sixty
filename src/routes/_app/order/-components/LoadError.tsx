import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";

export function LoadError(props: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-4 py-8">
      <Typography text="pages.order.load_error" />
      <Button variant="outline" onClick={props.onRetry}>
        <Typography text="pages.order.retry" />
      </Button>
    </div>
  );
}
