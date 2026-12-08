import { Utilities } from "@/helper/utilities";

export const formatPrice = (cents: number) =>
  Utilities.formatNumber(cents / 100, "en-US", {
    style: "currency",
    currency: "USD",
  });
