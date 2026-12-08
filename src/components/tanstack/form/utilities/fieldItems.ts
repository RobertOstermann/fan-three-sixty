import type { TranslationFunction, TranslationKey } from "@/i18n/constants";

/**
 * An option for a select, multi-select, combobox, or radio group field. Pass
 * `text` (a translation key the field translates) for fixed options, or `label`
 * (already-displayable text) for options built from data, like names.
 */
export type FieldItem<T> = {
  value: T;
  disabled?: boolean;
} & ({ text: TranslationKey; label?: never } | { label: string; text?: never });

/** A `FieldItem` whose display text has been resolved. */
export type LabeledFieldItem<T> = {
  value: T;
  label: string;
  disabled?: boolean;
};

/**
 * Resolves each item's display text, translating `text` items.
 *
 * @param items The field's items.
 * @param t The translation function of the field component.
 */
export function getLabeledFieldItems<T>(
  items: readonly FieldItem<T>[],
  t: TranslationFunction,
): LabeledFieldItem<T>[] {
  return items.map((item) => ({
    value: item.value,
    label: item.text === undefined ? item.label : t(item.text),
    disabled: item.disabled,
  }));
}
