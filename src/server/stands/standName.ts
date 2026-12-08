import { SqlQueryError } from "@prisma/orm-family-sql/errors";
import { TRPCError } from "@trpc/server";

import { NAME_TAKEN } from "./standSchema";

/** Turns the database's duplicate name error into one forms can explain. */
export function rejectTakenName(error: unknown): never {
  if (
    SqlQueryError.is(error) &&
    error.constraint?.startsWith("stand_unique_name")
  ) {
    throw new TRPCError({ code: "CONFLICT", message: NAME_TAKEN });
  }

  throw error;
}
