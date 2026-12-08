import dayjs from "dayjs";

export const isoFormat = "YYYY-MM-DD";

/**
 * Returns a date formatted as an ISO date string (YYYY-MM-DD).
 *
 * @param date - Optional date to format. Defaults to today.
 */
export function toIsoDate(date?: dayjs.ConfigType): string {
  return dayjs(date).format(isoFormat);
}
