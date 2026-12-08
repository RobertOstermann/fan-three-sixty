import { useEffect } from "react";
import type { AnyFormApi } from "@tanstack/react-form";
import { useSelector } from "@tanstack/react-form";

/**
 * Calls `onDirtyChange` whenever the form starts or stops differing from its
 * default values. Changing a field and changing it back counts as no change.
 * Pair it with `useDiscardChanges` to confirm before closing a form with
 * unsaved changes.
 *
 * @param form - The form from `useAppForm`.
 * @param onDirtyChange - Called with `true` once a value differs from its
 *   default, and `false` once they all match again.
 */
export function useOnFormDirtyChange(
  form: AnyFormApi,
  onDirtyChange: ((isDirty: boolean) => void) | undefined,
) {
  const isDirty = useSelector(form.store, (state) => !state.isDefaultValue);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);
}
