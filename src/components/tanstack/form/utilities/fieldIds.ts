/**
 * The DOM ids of a field's control and its error message. They're unique per
 * form, so two forms with a field of the same name can be mounted at once, and
 * the same for every caller with the same field (the field component and its
 * `FieldWrapper`). `formId` comes from React's `useId`, so the server and the
 * browser agree on it.
 *
 * @param field - The field, from `useFieldContext` or `form.AppField`.
 *
 * @returns `id` for the control (and the label's `htmlFor`), and `errorId` for
 *   the error message, which the control names as its description.
 */
export function getFieldIds(field: { form: { formId: string }; name: string }) {
  const id = `form-${field.form.formId}-${field.name}`;

  return { id, errorId: `${id}-error` };
}
