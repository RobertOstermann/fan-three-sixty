import { Logger } from "@/helper/logger";
import type { TranslationKey } from "@/i18n/constants";
import { tKey } from "@/i18n/constants";

const warnedMessages = new Set<string>();

/** Zod issue codes raised when a value is missing or nothing was picked. */
const EMPTY_VALUE_CODES = new Set([
  "invalid_type",
  "invalid_value",
  "invalid_union",
]);

/**
 * Treats a message as a translation key. Keys never contain spaces, so a
 * message with one is zod's own text (a schema without a `tKey` message). It is
 * flagged in dev and replaced with a generic key, so zod's English text never
 * reaches the user.
 *
 * @param message - The issue's message.
 * @param code - The zod issue code, if the error is a zod issue.
 */
function asTranslationKey(message: string, code?: unknown): TranslationKey {
  if (!/\s/.test(message)) return message as TranslationKey;

  // Once per message, since fields read their error on every render
  if (import.meta.env.DEV && !warnedMessages.has(message)) {
    warnedMessages.add(message);
    Logger.logWarn(
      `Validation message "${message}" isn't a translation key. Give the schema a tKey(...) message.`,
    );
  }

  return typeof code === "string" && EMPTY_VALUE_CODES.has(code)
    ? tKey("form.error.required")
    : tKey("form.error.pattern");
}

/**
 * Retrieves the first validation error for a field as a translation key.
 *
 * Schemas and validators return translation keys (`tKey(...)`) instead of
 * translated text, so the field components translate the error when it renders
 * and the text follows language changes.
 *
 * @param errors - The field's `state.meta.errors`.
 *
 * @returns The translation key of the first error, if any.
 */
export function getFieldErrorKey(
  errors: readonly unknown[],
): TranslationKey | undefined {
  const error = errors.at(0);

  if (typeof error === "string") {
    return asTranslationKey(error);
  }

  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return asTranslationKey(
      error.message,
      "code" in error ? error.code : undefined,
    );
  }

  return undefined;
}
