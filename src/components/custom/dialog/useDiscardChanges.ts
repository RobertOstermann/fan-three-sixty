import { useState } from "react";

import type { DiscardChangesDialogProps } from "@/components/custom/dialog/DiscardChangesDialog";
import type { TranslationKey } from "@/i18n/constants";

type Options = {
  /** The guarded component's own `onOpenChange`, e.g. a sheet's or dialog's */
  onOpenChange: (open: boolean) => void;
  /** Passed on to `DiscardChangesDialog` */
  description?: TranslationKey;
};

/**
 * Guards closing a sheet or dialog while it holds unsaved changes. Every way of
 * closing it (the close button, Escape, clicking outside, a `SheetClose` /
 * `DialogClose` button) goes through its `onOpenChange`, so wrapping that is
 * enough: while dirty, closing asks for confirmation first.
 *
 * A sheet that holds a form should use `FormSheet`, which wires this up. Use
 * the hook directly for anything else, such as a dialog. Render
 * `DiscardChangesDialog` inside the guarded content, so it nests: closing it
 * leaves the sheet or dialog open.
 *
 * @example
 *   const discardChanges = useDiscardChanges({ onOpenChange: setOpen });
 *
 *   <Dialog open={open} onOpenChange={discardChanges.onOpenChange}>
 *   <DialogContent>
 *   <MyForm
 *   onDirtyChange={discardChanges.setIsDirty}
 *   onSaved={discardChanges.close}
 *   />
 *   <DiscardChangesDialog {...discardChanges.dialogProps} />
 *   </DialogContent>
 *   </Dialog>
 *
 * @returns
 *
 *   - `onOpenChange`: pass to the guarded component instead of your own.
 *   - `setIsDirty`: report whether there are unsaved changes, e.g. with
 *       `useOnFormDirtyChange`.
 *   - `close`: closes without asking, e.g. once the changes are saved.
 *   - `dialogProps`: spread onto `DiscardChangesDialog`.
 */
export function useDiscardChanges(options: Options) {
  const { onOpenChange, description } = options;

  const [isDirty, setIsDirty] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);

  const close = () => {
    setIsDirty(false);
    setIsConfirming(false);
    onOpenChange(false);
  };

  const dialogProps: DiscardChangesDialogProps = {
    open: isConfirming,
    onOpenChange: setIsConfirming,
    onDiscard: close,
    description,
  };

  return {
    onOpenChange: (open: boolean) => {
      if (!open && isDirty) {
        setIsConfirming(true);

        return;
      }

      onOpenChange(open);
    },
    setIsDirty,
    close,
    dialogProps,
  };
}
