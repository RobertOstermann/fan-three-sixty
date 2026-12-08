import { Button } from "@/components/shadcn/ui/button";
import { useTranslation } from "@/i18n/hooks";

type Props = {
  /** The procedure's name, shown on the button */
  name: string;
  query: {
    data: unknown;
    error: { message: string; data?: unknown } | null;
    isFetching: boolean;
    refetch: () => unknown;
  };
};

/** A button that runs a query, and the JSON it returned. */
export function ApiCall(props: Props) {
  const { name, query } = props;

  const { t } = useTranslation();

  const response = query.error ? { error: query.error.message } : query.data;

  return (
    <div className="flex w-full flex-col items-start gap-2">
      <Button
        variant="outline"
        disabled={query.isFetching}
        onClick={() => void query.refetch()}
      >
        {t("pages.home.call", { name })}
      </Button>

      {response !== undefined && (
        <pre
          aria-live="polite"
          className="w-full overflow-x-auto rounded-md bg-muted p-3 text-sm"
        >
          {JSON.stringify(response, null, 2)}
        </pre>
      )}
    </div>
  );
}
