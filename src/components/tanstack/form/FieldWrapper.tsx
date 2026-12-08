import type { PropsWithChildren } from "react";
import { cn } from "cn";

import { Label } from "@/components/shadcn/ui/label";
import { getFieldIds } from "@/components/tanstack/form/utilities/fieldIds";
import { getFieldErrorKey } from "@/components/tanstack/form/utilities/getFieldErrorKey";
import { useFieldContext } from "@/helper/tanstack/tanstackFormContext";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

export type FieldWrapperProps = {
  className?: string;
  label: TranslationKey;
  labelClassName?: string;
  /** Shown under the label, such as a hint about what to enter */
  description?: TranslationKey;
  hasError?: boolean;
  /**
   * Already-translated error content that overrides the field's validation
   * error (e.g. a server error with interpolated values).
   */
  errorMessage?: React.ReactNode;
  /**
   * Whether clicking the label activates the field. Turn it off for fields
   * whose control is a button that opens a popup (selects, comboboxes), so the
   * label only focuses the control instead of opening it.
   *
   * @default true
   */
  labelActivatesField?: boolean;
  /** Marks the label with an asterisk. Validation still comes from the schema. */
  required?: boolean;
  /**
   * Keeps the error row's height while there's no error, so the layout doesn't
   * shift. Turn it off where the field must sit evenly in its container.
   *
   * @default true
   */
  reserveErrorSpace?: boolean;
};

/**
 * Picks the props a field hands on to its `FieldWrapper`, so every field
 * supports all of them.
 *
 * @param props - The field's props.
 */
export function getWrapperProps(props: FieldWrapperProps): FieldWrapperProps {
  const {
    className,
    label,
    labelClassName,
    description,
    hasError,
    errorMessage,
    labelActivatesField,
    required,
    reserveErrorSpace,
  } = props;

  return {
    className,
    label,
    labelClassName,
    description,
    hasError,
    errorMessage,
    labelActivatesField,
    required,
    reserveErrorSpace,
  };
}

/**
 * The label is a translation key (`label`) or, for labels that come from data
 * such as a payout method's fields, display text (`labelText`).
 */
type FieldWrapperLabel =
  | { label: TranslationKey; labelText?: never }
  | { labelText: string; label?: never };

type FieldWrapperLayout = {
  /**
   * Puts the control beside the label instead of under it, for small controls
   * such as a button that opens a picker.
   */
  inline?: boolean;
};

export function FieldWrapper(
  props: PropsWithChildren<
    Omit<FieldWrapperProps, "label"> & FieldWrapperLabel & FieldWrapperLayout
  >,
) {
  const {
    children,
    className,
    label,
    labelText,
    labelClassName,
    hasError = false,
    errorMessage,
    labelActivatesField = true,
    required = false,
    reserveErrorSpace = true,
    description,
    inline = false,
  } = props;

  const { t } = useTranslation();
  const field = useFieldContext();
  const ids = getFieldIds(field);

  // Validation errors are translation keys (see `getFieldErrorKey`)
  const fieldErrorKey = getFieldErrorKey(field.state.meta.errors);
  const fieldError = fieldErrorKey !== undefined;
  // The placeholder keeps the row's height while it is invisible
  const fieldErrorMessage = t(fieldErrorKey ?? "components.form.placeholder");

  const formError = (hasError && errorMessage) || fieldError;

  const labelElement = (
    <Label
      htmlFor={ids.id}
      className={labelClassName}
      onClick={
        labelActivatesField
          ? undefined
          : (event) => {
              // Cancels the label's click on its control, which would open
              // the popup, and only moves focus there.
              event.preventDefault();
              document.getElementById(ids.id)?.focus();
            }
      }
    >
      {required && (
        <span aria-hidden className="-me-1.5 text-destructive">
          *
        </span>
      )}
      {label ? t(label) : labelText}
    </Label>
  );
  const heading = description ? (
    <div className="flex flex-col gap-1">
      {labelElement}
      {/* Indented like the label, which `Label` pads to line up with inputs */}
      <p className="ps-2 text-sm text-muted-foreground">{t(description)}</p>
    </div>
  ) : (
    labelElement
  );

  return (
    // Positioned so Base UI's hidden inputs scroll with the field: focusing one
    // positioned against the sheet would scroll the whole sheet.
    <div
      className={cn(
        "relative flex w-full flex-col gap-1",
        reserveErrorSpace && "pb-2",
        className,
      )}
    >
      {inline ? (
        <div className="flex items-center justify-between gap-4">
          {heading}
          {children}
        </div>
      ) : (
        <>
          {heading}
          {children}
        </>
      )}
      {(reserveErrorSpace || formError) && (
        <p
          // Only a shown error gets the id the control names as its description
          id={formError ? ids.errorId : undefined}
          className={cn(
            "ps-2 text-start text-sm text-destructive",
            formError ? "" : "invisible",
          )}
        >
          {errorMessage ? errorMessage : fieldErrorMessage}
        </p>
      )}
    </div>
  );
}
