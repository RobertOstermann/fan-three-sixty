import { cn } from "cn";

import { Label } from "@/components/shadcn/ui/label";
import { Switch } from "@/components/shadcn/ui/switch";
import type { FieldWrapperProps } from "@/components/tanstack/form/FieldWrapper";
import { getFieldErrorKey } from "@/components/tanstack/form/utilities/getFieldErrorKey";
import { useFieldControlProps } from "@/components/tanstack/form/utilities/useFieldControlProps";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

type Props = {
  /** Shown under the label */
  description?: TranslationKey;
  disabled?: boolean;
} & Pick<
  FieldWrapperProps,
  | "label"
  | "className"
  | "labelClassName"
  | "required"
  | "hasError"
  | "errorMessage"
>;

/**
 * A boolean field shown as a switch, with the label beside it. The error row
 * only shows when a validator rejects the value.
 */
export function SwitchField(props: Props) {
  const {
    label,
    description,
    disabled,
    className,
    labelClassName,
    required = false,
    hasError = false,
    errorMessage,
  } = props;

  const { t } = useTranslation();
  const { field, ids, controlProps } = useFieldControlProps<boolean>(hasError);

  // As in `FieldWrapper`: a caller's message wins over the validation error
  const fieldErrorKey = getFieldErrorKey(field.state.meta.errors);
  const shownError =
    (hasError && errorMessage) || (fieldErrorKey && t(fieldErrorKey));

  return (
    // Positioned so the hidden input scrolls with the field (see `FieldWrapper`)
    <div className={cn("relative flex flex-col gap-1 pb-2", className)}>
      <div className="flex items-center justify-between gap-4">
        <div className="flex flex-col gap-1">
          <Label htmlFor={ids.id} className={labelClassName}>
            {required && (
              <span aria-hidden className="-me-1.5 text-destructive">
                *
              </span>
            )}
            {t(label)}
          </Label>
          {description && (
            // Indented like the label, which `Label` pads to line up with inputs
            <p className="ps-2 text-sm text-muted-foreground">
              {t(description)}
            </p>
          )}
        </div>
        <Switch
          {...controlProps}
          name={field.name}
          checked={!!field.state.value}
          onCheckedChange={(checked) => field.handleChange(checked)}
          onBlur={field.handleBlur}
          disabled={disabled}
        />
      </div>
      {shownError && (
        <p
          id={ids.errorId}
          className="ps-2 text-start text-sm text-destructive"
        >
          {shownError}
        </p>
      )}
    </div>
  );
}
