import { getFieldErrorKey } from "@/components/tanstack/form/utilities/getFieldErrorKey";
import { useFieldContext } from "@/helper/tanstack/tanstackFormContext";

/**
 * Whether the current field should show as invalid: it has a validation error,
 * or the caller marks it with `hasError`. Use it for `aria-invalid` and error
 * styling inside a field component.
 *
 * @param hasError - An error the caller knows about, e.g. from a field group.
 */
export function useFieldError(hasError = false) {
  const field = useFieldContext<unknown>();

  return hasError || getFieldErrorKey(field.state.meta.errors) !== undefined;
}
