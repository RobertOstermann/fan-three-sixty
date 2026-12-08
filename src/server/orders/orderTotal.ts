/** What a set of order lines costs, in cents */
export const totalCents = (lines: { priceCents: number; quantity: number }[]) =>
  lines.reduce((total, line) => total + line.priceCents * line.quantity, 0);
