import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import type { TranslationKey } from "@/i18n/constants";

type Props = {
  /** What could not be loaded */
  text?: TranslationKey;
  onRetry: () => void;
};

/** A failed load: what went wrong and a way to try again. */
export function LoadError(props: Props) {
  const { text = "components.load_error.message", onRetry } = props;

  return (
    <div role="alert" className="flex flex-col items-center gap-4 p-8">
      <Typography className="text-center" text={text} />
      <Button variant="outline" onClick={onRetry}>
        <Typography text="components.load_error.retry" />
      </Button>
    </div>
  );
}
