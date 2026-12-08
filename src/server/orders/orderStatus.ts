/** In the order an order moves through them; matches the contract's enum */
export const ORDER_STATUSES = [
  "pending",
  "in_progress",
  "ready",
  "completed",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** What is still being handled; completed orders have been picked up */
export const OPEN_STATUSES = ["pending", "in_progress", "ready"] as const;

/** An order moves forward one step at a time, or back to any earlier one */
export const canMove = (from: OrderStatus, to: OrderStatus) => {
  const steps = ORDER_STATUSES.indexOf(to) - ORDER_STATUSES.indexOf(from);

  return steps === 1 || steps < 0;
};
