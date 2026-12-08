/** There is no ticketing system, so these stand in for real tickets */
const DEMO_TICKETS = new Set(
  Array.from({ length: 10 }, (_, index) => `DEMO-${1001 + index}`),
);

export const isValidTicket = (code: string) => DEMO_TICKETS.has(code);
