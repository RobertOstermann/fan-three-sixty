import { XIcon } from "lucide-react";

import { Button } from "@/components/shadcn/ui/button";
import { useFieldContext } from "@/helper/tanstack/tanstackFormContext";
import { useTranslation } from "@/i18n/hooks";

type Props<T> = {
  /** The value the field is set to when cleared */
  value: T;
};

/**
 * The clear button over a select-like field's trigger. Render it as a sibling
 * of the trigger, inside a `relative` wrapper, since a button can't be nested
 * in one, and give the trigger `pe-12` to make room.
 */
export function FieldClearButton<T>(props: Props<T>) {
  const { value } = props;

  const { t } = useTranslation();
  const field = useFieldContext<T>();

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={t("components.form.clear")}
      className="absolute inset-e-8 top-1/2 size-6 -translate-y-1/2 text-muted-foreground"
      onClick={() => {
        field.handleChange(value);
        field.handleBlur();
      }}
    >
      <XIcon className="size-4" />
    </Button>
  );
}
