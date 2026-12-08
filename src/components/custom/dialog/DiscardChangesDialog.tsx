import { ConfirmDialog } from "@/components/custom/dialog/ConfirmDialog";

export type DiscardChangesDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Called when the user confirms that their changes can be thrown away. */
  onDiscard: () => void;
};

/**
 * Asks the user to confirm closing something with unsaved changes. Drive it
 * with `useDiscardChanges`, which hands back these props.
 */
export function DiscardChangesDialog(props: DiscardChangesDialogProps) {
  const { open, onOpenChange, onDiscard } = props;

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title="components.discard_changes.title"
      description="components.discard_changes.description"
      confirmLabel="components.discard_changes.confirm"
      cancelLabel="components.discard_changes.cancel"
      onConfirm={onDiscard}
    />
  );
}
