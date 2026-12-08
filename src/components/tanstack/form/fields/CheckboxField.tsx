import { cn } from "cn";

import { Checkbox } from "@/components/shadcn/ui/checkbox";
import { Label } from "@/components/shadcn/ui/label";
import type { FieldWrapperProps } from "@/components/tanstack/form/FieldWrapper";
import { getFieldErrorKey } from "@/components/tanstack/form/utilities/getFieldErrorKey";
import { useFieldControlProps } from "@/components/tanstack/form/utilities/useFieldControlProps";
import { useTranslation } from "@/i18n/hooks";

type Props = {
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
 * A boolean field shown as a checkbox, with the label beside it. A validation
 * error (e.g. a required consent) shows under it.
 */
export function CheckboxField(props: Props) {
  const {
    label,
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
      <div className="flex items-center gap-2">
        <Checkbox
          {...controlProps}
          name={field.name}
          checked={!!field.state.value}
          onCheckedChange={(checked) => field.handleChange(checked)}
          onBlur={field.handleBlur}
          disabled={disabled}
        />
        <Label
          htmlFor={ids.id}
          className={cn(
            "cursor-pointer ps-0 pb-0 leading-4 peer-disabled:cursor-not-allowed",
            labelClassName,
          )}
        >
          {required && (
            <span aria-hidden className="-me-1.5 text-destructive">
              *
            </span>
          )}
          {t(label)}
        </Label>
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
