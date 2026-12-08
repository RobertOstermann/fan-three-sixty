import type { ComponentProps } from "react";
import type { MutationStatus } from "@tanstack/react-query";

import { StatusButton } from "@/components/custom/button/StatusButton";
import { Typography } from "@/components/custom/Typography";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/shadcn/ui/alert-dialog";
import type { TranslationKey } from "@/i18n/constants";

export type ConfirmDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: TranslationKey;
  description: TranslationKey;
  /** Values for the description's placeholders, such as `{{name}}` */
  descriptionOptions?: ComponentProps<typeof Typography>["textOptions"];
  /** The confirm button's label */
  confirmLabel: TranslationKey;
  /** @default "text.cancel" */
  cancelLabel?: TranslationKey;
  onConfirm: () => void;
  /** @default "destructive" */
  variant?: "default" | "destructive";
  /**
   * The status of the mutation the confirm button runs. With it, the button
   * shows its progress and the dialog stays open, so close it in the mutation's
   * `onSuccess`. Without it, confirming closes the dialog.
   */
  status?: MutationStatus;
  onStatusReset?: () => void;
};

/**
 * Asks the user to confirm an action before it runs, such as deleting or
 * revoking something.
 *
 * @example
 *   <ConfirmDialog
 *     open={open}
 *     onOpenChange={setOpen}
 *     title={prefix("title")}
 *     description={prefix("description")}
 *     confirmLabel={prefix("confirm")}
 *     status={mutation.status}
 *     onStatusReset={() => mutation.reset()}
 *     onConfirm={() =>
 *       mutation.mutate(input, { onSuccess: () => setOpen(false) })
 *     }
 *   />;
 */
export function ConfirmDialog(props: ConfirmDialogProps) {
  const {
    open,
    onOpenChange,
    title,
    description,
    descriptionOptions,
    confirmLabel,
    cancelLabel = "text.cancel",
    onConfirm,
    variant = "destructive",
    status,
    onStatusReset,
  } = props;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            <Typography text={title} />
          </AlertDialogTitle>
          <AlertDialogDescription>
            <Typography text={description} textOptions={descriptionOptions} />
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={status === "pending"}>
            <Typography text={cancelLabel} />
          </AlertDialogCancel>
          {status ? (
            <StatusButton
              type="button"
              variant={variant}
              status={status}
              onStatusReset={onStatusReset}
              onClick={onConfirm}
            >
              <Typography text={confirmLabel} />
            </StatusButton>
          ) : (
            <AlertDialogAction
              variant={variant}
              onClick={() => {
                onConfirm();
                onOpenChange(false);
              }}
            >
              <Typography text={confirmLabel} />
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
