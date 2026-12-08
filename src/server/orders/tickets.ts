import { randomInt } from "node:crypto";

/** No 0, O, 1, I, or L, so a code is easy to read out at the counter */
const ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

/** A new order's ticket code. The order number is what identifies the order */
export const createTicketCode = () =>
  Array.from({ length: 6 }, () => ALPHABET[randomInt(ALPHABET.length)]).join(
    "",
  );
