const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

/** Money is stored in cents and shown in dollars */
export const formatPrice = (cents: number) => usd.format(cents / 100);
