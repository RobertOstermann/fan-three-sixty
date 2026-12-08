import type { CountryCode } from "libphonenumber-js";
import {
  getCountries,
  getCountryCallingCode,
  isSupportedCountry,
  isValidPhoneNumber,
  parsePhoneNumberWithError,
} from "libphonenumber-js";

import { Compare } from "@/helper/compare";

/**
 * Parses and validates a raw phone number string into a libphonenumber-js
 * object.
 *
 * @param phoneNumber - The raw string representation of the phone number.
 * @param defaultCountry - The country of a number typed without a calling code.
 *   Without it, the number is read as international (`+` is added).
 *
 * @returns A `PhoneNumber` object if valid; otherwise, `undefined`.
 */
export function getPhoneNumber(
  phoneNumber: string,
  defaultCountry?: CountryCode,
) {
  try {
    if (!phoneNumber) {
      return undefined;
    }

    const normalizedPhoneNumber =
      defaultCountry || phoneNumber.startsWith("+")
        ? phoneNumber
        : `+${phoneNumber}`;

    const isPhoneNumber = isValidPhoneNumber(
      normalizedPhoneNumber,
      defaultCountry,
    );

    if (!isPhoneNumber) {
      return undefined;
    }

    const phone = parsePhoneNumberWithError(
      normalizedPhoneNumber,
      defaultCountry,
    );

    if (!phone.isValid()) {
      return undefined;
    }

    return phone;
  } catch {
    return undefined;
  }
}

/** A country calling code option for a phone number's country select. */
export type PhoneNumberCountryCodeOption = {
  value: CountryCode;
  label: string;
  displayText: string;
};

/**
 * Generates a list of sorted select options for country codes with their
 * corresponding calling codes.
 *
 * - The function sorts countries alphabetically but ensures the `defaultCountry`
 *   appears at the top of the list for better UX. Country names come from
 *   `Intl.DisplayNames`.
 *
 * @param locale - The locale of the country names, e.g. `en-US`.
 * @param defaultCountry - The ISO country code (e.g., 'US') that should be
 *   prioritized at the top.
 *
 * @returns The options, with the ISO code as `value`, "Country (+1)" as
 *   `label`, and "+1 (US)" as `displayText`. Both are display text, not keys.
 */
export function getPhoneNumberCountryCodeOptions(
  locale: string,
  defaultCountry: string,
): PhoneNumberCountryCodeOption[] {
  const countryNames = new Intl.DisplayNames([locale], { type: "region" });
  const countryCodes = [
    ...(isSupportedCountry(defaultCountry) ? [defaultCountry] : []),
    ...getCountries().filter((code) => code !== defaultCountry),
  ];

  const options = countryCodes
    .map((countryCode) => {
      const callingCode = getCountryCallingCode(countryCode);

      const countryName = countryNames.of(countryCode) ?? countryCode;

      return {
        value: countryCode,
        label: `${countryName} (+${callingCode})`,
        displayText: `+${callingCode} (${countryCode})`,
      };
    })
    .sort(
      (x, y) =>
        Compare.priority(x.value, y.value, defaultCountry) ||
        Compare.string(x.label, y.label),
    );

  return options;
}

/**
 * Converts a formatted phone number string (e.g. "+1 (484) 245-2629") to its
 * E.164 format (e.g. "+14842452629").
 *
 * @param phoneNumber - The formatted phone number string to convert.
 * @param defaultCountry - The country of a number typed without a calling code
 *   (see {@link getPhoneNumber}).
 *
 * @returns The E.164 formatted phone number string if valid; otherwise,
 *   `undefined`.
 */
export function toE164PhoneNumber(
  phoneNumber: string,
  defaultCountry?: CountryCode,
): string | undefined {
  const phone = getPhoneNumber(phoneNumber, defaultCountry);
  return phone?.format("E.164");
}
