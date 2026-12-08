import { ms } from "convert";

type ToFixedOptions = {
  localeOptions?: Intl.NumberFormatOptions;
  fixed: number;
  round: boolean;
  style: "decimal" | "currency" | "percent" | "unit";
  dropZeros: boolean;
};

export class Utilities {
  /**
   * A promise that resolves after the given number of milliseconds. Accepts a
   * number (ms) or a time string (e.g. "1s", "500ms").
   *
   * @example
   *   // resolves after 1 second
   *   await Utilities.sleep("1s");
   *
   * @example
   *   // resolves after 100 milliseconds
   *   await Utilities.sleep(500);
   */
  public static async sleep(duration: number | string) {
    const delay = typeof duration === "string" ? ms(duration) : duration;
    return new Promise((resolve) => setTimeout(resolve, delay));
  }

  /**
   * Formats a number into a string with a fixed number of decimal places using
   * locale-aware formatting.
   *
   * @example
   *   // returns "1.50"
   *   Utilities.toFixed(1.5);
   *
   * @example
   *   // returns "1" (with dropZeros: true)
   *   Utilities.toFixed(1.0, { dropZeros: true });
   *
   * @returns A localized string representation of the number.
   */
  public static toFixed = (
    number?: number,
    options?: Partial<ToFixedOptions>,
  ) => {
    const {
      fixed = 2,
      round = true,
      dropZeros = false,
      style = "decimal",
      localeOptions,
    } = { ...options };
    const value = number ?? 0;

    const intlOptions: Intl.NumberFormatOptions | undefined = {
      style,
      minimumFractionDigits: fixed,
      maximumFractionDigits: fixed,
      roundingMode: round ? "halfExpand" : "trunc",
      trailingZeroDisplay: dropZeros ? "stripIfInteger" : "auto",
      ...localeOptions,
    };

    return Utilities.formatNumber(value, undefined, intlOptions);
  };

  /**
   * Formats a number for a locale. Use it instead of building an
   * `Intl.NumberFormat`.
   *
   * @example
   *   Utilities.formatNumber(0.25, "en-US", { style: "percent" }); // "25%"
   *
   * @param number - The number to format.
   * @param locale - The locale to format for; the browser's when `undefined`.
   * @param options - The `Intl.NumberFormat` options.
   *
   * @returns The formatted number, or the plain number when the options are
   *   invalid.
   */
  public static formatNumber = (
    number: number,
    locale: Intl.LocalesArgument,
    options?: Intl.NumberFormatOptions,
  ) => {
    try {
      return new Intl.NumberFormat(locale, options).format(number);
    } catch {
      return String(number);
    }
  };

  /**
   * Joins the truthy values of an array into a single string, dropping empty
   * values (`""`, `null`, `undefined`) instead of e.g. leaving a stray
   * separator where one would have gone.
   *
   * @example
   *   Utilities.joinTruthy(["John", "Doe"]); // "John Doe"
   *
   * @example
   *   // no separator — for concatenating rather than listing
   *   Utilities.joinTruthy(["+1", undefined], { separator: "" }); // "+1"
   *
   * @param parts - The values to join.
   * @param options.separator - The separator to join with. Defaults to a single
   *   space.
   *
   * @returns The truthy values joined into a single string.
   */
  public static joinTruthy(
    parts: (string | null | undefined)[],
    options?: { separator?: string },
  ): string {
    const separator = options?.separator ?? " ";
    return parts.filter(Boolean).join(separator).trim();
  }

  /**
   * Remove a single trailing slash from a URL or path.
   *
   * @example
   *   Utilities.stripTrailingSlash("https://example.com/"); // "https://example.com"
   */
  public static stripTrailingSlash(url: string): string {
    return url.replace(/\/$/, "");
  }
}
