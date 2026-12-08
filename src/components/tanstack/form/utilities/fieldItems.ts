import { byLabel } from "@/helper/compare";
import type { TranslationFunction, TranslationKey } from "@/i18n/constants";
import { tKey } from "@/i18n/constants";

/**
 * An option for a select, multi-select, combobox, or radio group field. Pass
 * `text` (a translation key the field translates) for fixed options, or `label`
 * (already-displayable text) for options built from data, like names.
 */
export type FieldItem<T> = {
  value: T;
  disabled?: boolean;
} & ({ text: TranslationKey; label?: never } | { label: string; text?: never });

/** The answer to a Yes / No question, as a string. */
export type YesNo = "yes" | "no";

/** Yes / No answers, as `"yes"` and `"no"`. */
export const YES_NO_ITEMS: FieldItem<YesNo>[] = [
  { value: "yes", text: tKey("text.yes") },
  { value: "no", text: tKey("text.no") },
];

/** Yes / No answers, as booleans. */
export const BOOLEAN_YES_NO_ITEMS: FieldItem<boolean>[] = [
  { value: true, text: tKey("text.yes") },
  { value: false, text: tKey("text.no") },
];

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

/**
 * Builds field items from data, sorted by label, such as clients or trials for
 * a select.
 *
 * @example
 *   toSortedItems(clients, (client) => client.name);
 *   toSortedItems(
 *     vendors,
 *     (vendor) => vendor.name,
 *     (vendor) => vendor.id,
 *   );
 *
 * @param list The records to offer.
 * @param getLabel The display text of a record.
 * @param getValue The value of a record. Defaults to its `uid`.
 */
export function toSortedItems<T extends { uid: string }>(
  list: readonly T[],
  getLabel: (item: T) => string,
): LabeledFieldItem<string>[];
export function toSortedItems<T, V>(
  list: readonly T[],
  getLabel: (item: T) => string,
  getValue: (item: T) => V,
): LabeledFieldItem<V>[];
export function toSortedItems<T, V>(
  list: readonly T[],
  getLabel: (item: T) => string,
  getValue?: (item: T) => V,
): LabeledFieldItem<V | string>[] {
  return list
    .map((item) => ({
      value: getValue ? getValue(item) : (item as { uid: string }).uid,
      label: getLabel(item),
    }))
    .sort(byLabel);
}
