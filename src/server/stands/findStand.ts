import { TRPCError } from "@trpc/server";

import type { db } from "@/server/prisma/db";

export type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** Locks the stand for the transaction. Deleted stands are not found. */
export async function findStand(tx: Tx, id: number) {
  const stand = await tx.orm.public.Stand.where({ id }).forUpdate().first();
  if (!stand || stand.deletedAt) throw new TRPCError({ code: "NOT_FOUND" });

  return stand;
}
