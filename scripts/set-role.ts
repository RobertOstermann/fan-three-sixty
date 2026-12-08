/**
 * Sets a role directly in the database, for the first admin and for demos. The
 * person must have signed in once.
 *
 * Usage: npm run db:role -- <email> <admin|owner|staff|customer>
 *
 * Also restores a deleted user. Owners and staff are added to a "Demo Stand", created if needed.
 */

import "dotenv/config";

import { db } from "../src/server/prisma/db";

const [email, role] = process.argv.slice(2);

async function main() {
  if (!email || !["admin", "owner", "staff", "customer"].includes(role ?? "")) {
    throw new Error("Usage: npm run db:role -- <email> <role>");
  }

  const user = await db.orm.public.User.first({ email: email.toLowerCase() });
  if (!user) throw new Error(`${email} has not signed in yet`);

  await db.orm.public.User.where({ id: user.id }).update({
    isAdmin: role === "admin",
    // Restores a deleted user
    deletedAt: null,
  });
  await db.orm.public.StandMember.where({ userId: user.id }).delete();

  if (role === "owner" || role === "staff") {
    const stand =
      (await db.orm.public.Stand.first({ name: "Demo Stand" })) ??
      (await db.orm.public.Stand.create({
        name: "Demo Stand",
        location: "Section 101",
      }));

    await db.orm.public.StandMember.create({
      userId: user.id,
      standId: stand.id,
      role,
    });
  }

  console.log(`${email} is now ${role}`);
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
