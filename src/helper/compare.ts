export class Compare {
  /**
   * Compares two strings for sorting, providing safe handling for null or
   * undefined values.
   *
   * - `null` or `undefined` values are sorted to the top (x) or bottom (y).
   * - Defaults to a "base" sensitivity (ignores case and accents) if no options
   *   are provided.
   *
   * @returns A number indicating whether x comes before (negative), after
   *   (positive), or is the same as y (zero).
   */
  public static string = (
    x?: string | null,
    y?: string | null,
    locales?: string | string[],
    options?: Intl.CollatorOptions,
  ) => {
    if (!x && !y) return 0;
    if (!y) return 1;
    if (!x) return -1;

    return x.localeCompare(y, locales, options ?? { sensitivity: "base" });
  };

  /**
   * Compares two booleans for sorting. By default, `true` values are sorted to
   * the top.
   *
   * @param trueFirst - When `true` (default), `true` values sort before
   *   `false`.
   *
   * @returns A number indicating whether x comes before (negative), after
   *   (positive), or is the same as y (zero).
   */
  public static boolean = (
    x?: boolean | null,
    y?: boolean | null,
    trueFirst = true,
  ): number => {
    if (x === y) return 0;
    const order = trueFirst ? -1 : 1;
    if (x) return order;
    return -order;
  };

  /**
   * Compares two items based on whether they match a priority value. Items
   * matching the value are sorted to the top.
   *
   * @param priorityValue - The value to sort first.
   *
   * @returns A number indicating whether x comes before (negative), after
   *   (positive), or is the same as y (zero).
   */
  public static priority<T>(x: T, y: T, priorityValue: T): number {
    const firstMatch = x === priorityValue;
    const secondMatch = y === priorityValue;

    if (firstMatch === secondMatch) return 0;
    return firstMatch ? -1 : 1;
  }
}

/**
 * Sorts select options by their `label`, ignoring case and accents.
 *
 * @example
 *   clients.map((c) => ({ value: c.uid, label: c.name })).sort(byLabel);
 */
export const byLabel = (x: { label: string }, y: { label: string }) =>
  Compare.string(x.label, y.label);
