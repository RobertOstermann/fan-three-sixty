import { initReactI18next } from "react-i18next";
import language from "@locales/en-US/language.json";
import translation from "@locales/en-US/translation.json";
import i18next from "i18next";

import type { Locale } from "@/i18n/languages";
import { getValidLocale, LOCALES } from "@/i18n/languages";
import { defaultNamespaces, namespaces } from "./constants";

// Resources are bundled so the server and the browser render the same text.
i18next.use(initReactI18next).init({
  lng: "en-US",
  supportedLngs: LOCALES,
  fallbackLng: "en-US",
  resources: { "en-US": { language, translation } },
  ns: namespaces,
  defaultNS: defaultNamespaces,
  initAsync: false,
});

/**
 * Retrieve the current language outside of React. Inside components, use
 * `language` from `useTranslation` instead so it re-renders on language
 * changes.
 *
 * @returns The current locale, or `""` if no supported language is resolved
 */
export function getCurrentLanguage(): Locale {
  return getValidLocale(i18next.resolvedLanguage ?? i18next.language);
}

// eslint-disable-next-line import/no-default-export
export default i18next;
