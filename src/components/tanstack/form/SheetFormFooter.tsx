import type { MutationStatus } from "@tanstack/react-query";

import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import { SheetClose, SheetFooter } from "@/components/shadcn/ui/sheet";
import { SubmitButton } from "@/components/tanstack/form/SubmitButton";
import type { TranslationKey } from "@/i18n/constants";

type Props = {
  status: MutationStatus;
  onStatusReset?: () => void;
  /**
   * The submit button's label
   *
   * @default "text.save"
   */
  submitLabel?: TranslationKey;
  /** Interpolation values for `submitLabel` */
  submitLabelOptions?: React.ComponentProps<typeof Typography>["textOptions"];
  /** Disables the submit button, e.g. until something changes */
  disabled?: boolean;
  /**
   * Disables the cancel button
   *
   * @default status === "pending"
   */
  cancelDisabled?: boolean;
  /** Classes for the footer, e.g. `sm:flex-row sm:justify-end` for one row */
  className?: string;
  /** Extra buttons, shown between submit and cancel */
  children?: React.ReactNode;
};

/**
 * The submit and cancel buttons at the bottom of a form in a sheet. Cancel
 * closes the sheet through its `onOpenChange`, so `FormSheet` still asks before
 * throwing changes away. Render it as `form.SheetFormFooter`, inside the form's
 * `form.AppForm`.
 */
export function SheetFormFooter(props: Props) {
  const {
    status,
    onStatusReset,
    submitLabel = "text.save",
    submitLabelOptions,
    disabled = false,
    cancelDisabled = status === "pending",
    className,
    children,
  } = props;

  return (
    <SheetFooter className={className}>
      <SubmitButton
        status={status}
        onStatusReset={onStatusReset}
        disabled={disabled}
      >
        <Typography text={submitLabel} textOptions={submitLabelOptions} />
      </SubmitButton>
      {children}
      <SheetClose
        render={<Button variant="outline" size="lg" />}
        disabled={cancelDisabled}
      >
        <Typography text="text.cancel" />
      </SheetClose>
    </SheetFooter>
  );
}
