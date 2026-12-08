import type { Tx } from "./findStand";

/**
 * Makes a person the stand's owner, in place of any other stand role they had.
 * A stand has one owner, so the previous one becomes a customer.
 */
export async function makeOwner(tx: Tx, standId: number, userId: string) {
  await tx.orm.public.StandMember.where({ standId, role: "owner" }).deleteAll();
  await tx.orm.public.StandMember.where({ userId }).deleteAll();
  await tx.orm.public.StandMember.create({ userId, standId, role: "owner" });
}
