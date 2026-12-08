import { useState } from "react";

/**
 * The value, or the last one that wasn't `undefined`. A sheet or dialog keeps
 * showing its content with it while it animates closed.
 *
 * @param isEqual - For values rebuilt on each render, so they aren't stored
 *   again every time.
 */
export function useLastDefined<T>(
  value: T | undefined,
  isEqual: (a: T, b: T) => boolean = Object.is,
) {
  const [last, setLast] = useState(value);
  if (value !== undefined && (last === undefined || !isEqual(value, last))) {
    setLast(value);
  }

  return value ?? last;
}
