import { useState } from "react";

/**
 * The state of a `ConfirmDialog` that asks about one record at a time. The
 * record stays set after closing, so the dialog keeps its text while it
 * animates out.
 *
 * @example
 *   const confirm = useConfirm<Stand>();
 *   <ConfirmDialog {...confirm.dialogProps} onConfirm={() => remove(confirm.target)} />;
 */
export function useConfirm<T>() {
  const [target, setTarget] = useState<T>();
  const [isOpen, setIsOpen] = useState(false);

  return {
    target,
    /** Opens the dialog about a record */
    ask: (next: T) => {
      setTarget(next);
      setIsOpen(true);
    },
    close: () => setIsOpen(false),
    dialogProps: { open: isOpen, onOpenChange: setIsOpen },
  };
}
