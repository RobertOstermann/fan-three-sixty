// ParseKeys is needed here to build TranslationKey

import type { ParseKeys, TOptions } from "i18next";
import type { ArrayElement } from "type-fest";

import type { DotSeparatedPrefixes } from "@/types/utilities";

export const namespaces = ["language", "translation"] as const;
export const defaultNamespaces = "translation";

export type AppNamespaces = ArrayElement<typeof namespaces>;

/* Keys from non-default namespaces (no prefix required). */
type NonDefaultNamespaces = Exclude<AppNamespaces, "translation">;

/* Keys from default namespace (no prefix required). */
type DefaultNamespaceKeys = ParseKeys<"translation">;

/* Keys from non-default namespaces (prefix required). */
export type NonDefaultNamespaceKeys = {
  [K in NonDefaultNamespaces]: `${K}:${ParseKeys<K>}`;
}[NonDefaultNamespaces];

/* All translation keys - default without prefix, others with required prefix. */
export type TranslationKey<NS extends AppNamespaces = never> = [NS] extends [
  never,
]
  ? DefaultNamespaceKeys | NonDefaultNamespaceKeys
  : NS extends AppNamespaces
    ? ParseKeys<NS>
    : never;

/* Custom translation function with proper key typing */
export type TranslationFunction<NS extends AppNamespaces = never> = {
  (key: TranslationKey<NS>, options?: TOptions): string;
  (key: TranslationKey<NS>, defaultValue?: string, options?: TOptions): string;
};

/** A helper to ensure the key is a translation key. */
export const tKey = (key: TranslationKey) => key;

/** Recursively extracts all valid dot-separated prefixes from TranslationKey. */
type TranslationKeyPrefix = TranslationKey extends `${infer NS}:${infer Key}`
  ? `${NS}:${DotSeparatedPrefixes<Key>}`
  : DotSeparatedPrefixes<TranslationKey>;

/** Extracts the valid suffixes that can follow a given translation key prefix. */
type TranslationKeySuffix<TPrefix extends TranslationKeyPrefix> =
  Extract<
    TranslationKey,
    `${TPrefix}.${string}`
  > extends `${TPrefix}.${infer TSuffix}`
    ? TSuffix
    : never;

/**
 * Creates a helper that combines a translation key prefix with a suffix key,
 * returning a fully typed literal string.
 *
 * Autocomplete for `key` is limited to the valid suffixes for the provided
 * `prefix`.
 *
 * @example
 *   const prefix = withPrefix("pages.sign_in");
 *   const key = prefix("title"); // "pages.sign_in.title"
 */
export const withPrefix =
  <TPrefix extends TranslationKeyPrefix>(prefix: TPrefix) =>
  <TKey extends TranslationKeySuffix<TPrefix>>(
    key: TKey,
  ): `${TPrefix}.${TKey}` => {
    return `${prefix}.${key}` as `${TPrefix}.${TKey}`;
  };
