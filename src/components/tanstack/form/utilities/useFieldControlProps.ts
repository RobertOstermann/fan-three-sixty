// cspell:ignore describedby
import { getFieldIds } from "@/components/tanstack/form/utilities/fieldIds";
import { useFieldError } from "@/components/tanstack/form/utilities/useFieldError";
import { useFieldContext } from "@/helper/tanstack/tanstackFormContext";

/**
 * The current field, its DOM ids, and the props that tie its control to the
 * label and error message of its `FieldWrapper`. Spread `controlProps` onto the
 * control, so every field names its error and marks itself invalid the same
 * way.
 *
 * @param hasError - An error the caller knows about, e.g. from a field group.
 *
 * @returns `field` (from `useFieldContext`), `ids` (see `getFieldIds`),
 *   `formError` (whether to show the field as invalid), and `controlProps`
 *   (`id`, `aria-describedby`, and `aria-invalid`).
 */
export function useFieldControlProps<T>(hasError = false) {
  const field = useFieldContext<T>();
  const ids = getFieldIds(field);
  const formError = useFieldError(hasError);

  return {
    field,
    ids,
    formError,
    controlProps: {
      id: ids.id,
      "aria-describedby": ids.errorId,
      "aria-invalid": formError,
    },
  };
}
