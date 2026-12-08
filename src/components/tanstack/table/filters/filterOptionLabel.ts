import type { TranslationFunction } from "@/i18n/constants";
import type { FilterOption } from "@/types/global/tanstack";

/**
 * A filter option's display text: its translated `label` between its
 * untranslated `preText` and `postText`.
 *
 * @param option - The filter option.
 * @param t - The translation function.
 *
 * @returns The text to show for the option.
 */
export function getFilterOptionLabel(
  option: FilterOption,
  t: TranslationFunction,
) {
  return `${option.preText ?? ""}${option.label ? t(option.label) : ""}${option.postText ?? ""}`;
}
