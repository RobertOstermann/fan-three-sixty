import { LoadingSpinner } from "@/components/custom/LoadingSpinner";
import { useTranslation } from "@/i18n/hooks";

/** Shown when a page's route guard is slow, such as on a cold start. */
export function PendingComponent() {
  const { t } = useTranslation();

  return (
    <div
      role="status"
      aria-label={t("components.loading")}
      className="flex min-h-48 flex-1 items-center justify-center"
    >
      <LoadingSpinner className="size-8 text-muted-foreground" />
    </div>
  );
}
