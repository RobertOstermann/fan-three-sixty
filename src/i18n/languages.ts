import i18next from "i18next";
import type { Alphanumeric } from "type-fest";

import type { TranslationFunction, TranslationKey } from "@/i18n/constants";

type LocaleMetaEntry = {
  /** ISO country code for the locale */
  country: string;
  /** 2-letter country code (ISO 3166-1 alpha-2) */
  countryCode: `${Uppercase<Alphanumeric>}${Uppercase<Alphanumeric>}`;
  /**
   * Overrides the parenthetical shown in `nameWithCountry` (e.g. "LATAM") for
   * locales that don't map to a distinct ISO country code.
   */
  regionLabel?: string;
  /** Translation key for the language name */
  translationKey: TranslationKey;
};

/**
 * Mapping of locale codes to metadata. English (`en-US`) is intentionally
 * first; other locales are alphabetically sorted.
 */
const LOCALE_META = {
  // English shows up first
  "en-US": {
    country: "en-US",
    countryCode: "US",
    translationKey: "language:english",
  },
  // Sort alphabetically to avoid merge conflicts
} as const satisfies Record<string, LocaleMetaEntry>;

/** All locale codes available in the system */
export type LocaleCode = keyof typeof LOCALE_META;
export type LocaleCountry =
  (typeof LOCALE_META)[keyof typeof LOCALE_META]["country"];
type LocaleCountryCode =
  (typeof LOCALE_META)[keyof typeof LOCALE_META]["countryCode"];

/** A language available in the app, with localized display data */
type Language = {
  /** Locale code (e.g., "en-US") */
  key: LocaleCode;
  /** Translation key for the language name */
  translationKey: TranslationKey;
  /** 2-letter country code (ISO 3166-1 alpha-2) */
  countryCode: LocaleCountryCode;
  /** 2-letter language code (ISO 639-1), e.g. "en" from "en-US" */
  languageCode: string;
  /** Translated language name */
  name: string;
  /** Translated language name with country code, e.g. "English (US)" */
  nameWithCountry: string;
};

/** List of locale codes as an array */
export const LOCALES = Object.keys(LOCALE_META) as LocaleCode[];

/** String literal of Locales including an empty string fallback */
export type Locale = LocaleCode | "";

/** Base mapping of locale code to country code */
const countryByLocale = Object.fromEntries(
  LOCALES.map((localeCode) => [localeCode, LOCALE_META[localeCode].country]),
) as Record<LocaleCode, LocaleCountry>;

/** Mapping of locales (including fallback "") to country codes */
export const localeCountries: Record<Locale, LocaleCountry> = {
  ...countryByLocale,
  "": LOCALE_META["en-US"].country,
};

/**
 * Fixed English `t`, used only to derive a stable sort order regardless of the
 * active locale
 */
const tEnglish = i18next.getFixedT("en-US") as unknown as TranslationFunction;

/** Returns all available languages with localized names */
export const languages = (t: TranslationFunction): Language[] => {
  const allLanguages = LOCALES.map((key) => {
    const meta = LOCALE_META[key];
    const name = t(meta.translationKey);
    const regionLabel: string | undefined = (meta as LocaleMetaEntry)
      .regionLabel;
    return {
      key,
      translationKey: meta.translationKey,
      countryCode: meta.countryCode,
      languageCode: meta.country.slice(0, 2).toLowerCase(),
      name,
      nameWithCountry: `${name} (${regionLabel ?? meta.countryCode})`,
    };
  }).sort((a, b) => {
    if (a.key === "en-US") return -1;
    if (b.key === "en-US") return 1;

    const metaA: LocaleMetaEntry = LOCALE_META[a.key];
    const metaB: LocaleMetaEntry = LOCALE_META[b.key];
    const regionLabelA = metaA.regionLabel;
    const regionLabelB = metaB.regionLabel;

    const englishNameWithCountryA = `${tEnglish(metaA.translationKey)} (${regionLabelA ?? metaA.countryCode})`;
    const englishNameWithCountryB = `${tEnglish(metaB.translationKey)} (${regionLabelB ?? metaB.countryCode})`;

    return englishNameWithCountryA.localeCompare(englishNameWithCountryB);
  });

  return allLanguages;
};

/**
 * Returns the valid locale code for a given input.
 *
 * - If the input matches a locale (e.g., "en-US", "ar-EG", "es_LA"), return it.
 * - Otherwise, if `language` is given (e.g. "hu" from a device reporting
 *   "hu-US"), falls back to a locale matching that language code.
 * - Otherwise, returns the default fallback "".
 *
 * @param locale - The locale string to validate.
 * @param language - Optional language code to fall back to if `locale` doesn't
 *   match a supported locale (e.g., "en", "es").
 *
 * @returns The valid locale code or the default fallback "" if invalid.
 */
export function getValidLocale(
  locale: string | undefined,
  language?: string,
): Locale {
  if (validateLocale(locale)) return locale;

  // Normalize locale to handle both dash and underscore
  const normalizedLocale = locale?.replace("_", "-");

  // Check if locale matches a country locale (e.g., "en-US")
  if (normalizedLocale) {
    const matchedLocale = LOCALES.find(
      (code) =>
        LOCALE_META[code].country.toLowerCase() ===
        normalizedLocale.toLowerCase(),
    );
    if (matchedLocale) return matchedLocale;
  }

  // Fall back to matching just the language code (e.g. device reports
  // "hu-US" but our supported locale is "hu-HU")
  if (language) {
    const matchedLanguage = LOCALES.find(
      (code) =>
        LOCALE_META[code].country.split("-").at(0)?.toLowerCase() ===
        language.toLowerCase(),
    );
    if (matchedLanguage) return matchedLanguage;
  }

  return "";
}

/**
 * Checks if a string is a valid Locale.
 *
 * @returns `true` if valid, `false` otherwise
 */
export function validateLocale(locale: string | undefined): locale is Locale {
  if (locale === undefined) return false;

  return locale === "" || (LOCALES as string[]).includes(locale);
}

/**
 * Returns the first supported locale from the browser's preferred languages,
 * matching by language code when the exact region isn't supported (e.g. "es" or
 * "es-CL" resolve to "es-419"). This is what the "Default" language option
 * resolves to when the URL has no `{-$locale}` segment.
 *
 * @returns The browser's preferred supported locale, or `"en-US"`
 */
export function getBrowserLocale(): LocaleCode {
  const preferred =
    typeof navigator === "undefined"
      ? []
      : navigator.languages.length > 0
        ? navigator.languages
        : [navigator.language];

  for (const language of preferred) {
    const locale = getValidLocale(language, language.split("-").at(0));
    if (locale) return locale;
  }

  return "en-US";
}
