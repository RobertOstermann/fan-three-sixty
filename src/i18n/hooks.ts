import { useTranslation as useI18nTranslation } from "react-i18next";

import type { AppNamespaces, TranslationFunction } from "@/i18n/constants";
import { getValidLocale, localeCountries } from "@/i18n/languages";

/**
 * The app's `useTranslation`, typed against the `en-US` keys.
 *
 * @param namespace - The namespace to translate from. Defaults to
 *   `translation`.
 *
 * @returns `t` and `tEn` (always English), the `i18n` instance, the current
 *   `language` and its `locale`, and whether it reads right to left.
 */
export const useTranslation = <N extends AppNamespaces = never>(
  namespace?: N,
) => {
  const { t: tFunction, i18n } = useI18nTranslation(namespace);
  const { t: tFunctionEnglish } = useI18nTranslation(namespace, {
    lng: "en-US",
  });

  // Read from `i18n` so the value updates when the language changes
  const language = getValidLocale(i18n.resolvedLanguage);
  const locale = localeCountries[language];

  const t = tFunction as unknown as TranslationFunction<N>;
  const tEn = tFunctionEnglish as unknown as TranslationFunction<N>;

  return {
    t,
    tEn,
    i18n,
    language,
    locale,
    isRTL:
      typeof i18n.dir === "function" && i18n.language
        ? i18n.dir(i18n.language) === "rtl"
        : false,
  };
};
