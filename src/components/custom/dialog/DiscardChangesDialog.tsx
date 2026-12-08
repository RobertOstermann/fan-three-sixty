import { ConfirmDialog } from "@/components/custom/dialog/ConfirmDialog";
import type { TranslationKey } from "@/i18n/constants";

export type DiscardChangesDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called when the user confirms that their changes can be thrown away. */
  onDiscard: () => void;
  /**
   * Says what's being cancelled, e.g. "Are you sure you want to cancel this
   * transaction? Your progress will not be saved."
   *
   * @default "components.discard_changes.description"
   */
  description?: TranslationKey;
};

/**
 * Asks the user to confirm closing something with unsaved changes. Drive it
 * with `useDiscardChanges`, which hands back these props.
 */
export function DiscardChangesDialog(props: DiscardChangesDialogProps) {
  const {
    open,
    onOpenChange,
    onDiscard,
    description = "components.discard_changes.description",
  } = props;

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="components.discard_changes.title"
      description={description}
      confirmLabel="components.discard_changes.confirm"
      cancelLabel="components.discard_changes.cancel"
      onConfirm={onDiscard}
    />
  );
}
