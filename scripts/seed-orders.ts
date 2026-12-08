/**
 * Adds a few orders to a stand, to demo the queue. Fills an empty menu with the
 * sample items first. The orders belong to people who have signed in.
 *
 * Usage: npm run db:seed-orders -- "<stand name>"
 */

import "dotenv/config";

import { db } from "../src/server/prisma/db";
import { SAMPLE_MENU } from "../src/server/stands/sampleMenu";

const [name] = process.argv.slice(2);

async function main() {
  const stands = await db.orm.public.Stand.where((s) =>
    s.deletedAt.isNull(),
  ).all();
  const stand = stands.find((s) => s.name === name);
  if (!stand) {
    const names = stands.map((s) => s.name).join(", ");
    throw new Error(`Choose a stand: ${names || "none exist yet"}`);
  }

  const menu = () =>
    db.orm.public.MenuItem.where({ standId: stand.id })
      .where((item) => item.deletedAt.isNull())
      .all();
  let items = await menu();
  if (!items.length) {
    for (const item of SAMPLE_MENU) {
      await db.orm.public.MenuItem.create({ standId: stand.id, ...item });
    }
    items = await menu();
  }

  const users = await db.orm.public.User.where((u) =>
    u.deletedAt.isNull(),
  ).all();
  if (!users.length) throw new Error("Nobody has signed in yet");

  const statuses = [
    "pending",
    "pending",
    "pending",
    "in_progress",
    "ready",
    "completed",
  ] as const;

  for (const [index, status] of statuses.entries()) {
    const lines = [0, 1].map((offset) => ({
      item: items[(index + offset * 3) % items.length]!,
      quantity: offset ? 1 : (index % 3) + 1,
    }));

    await db.transaction(async (tx) => {
      const order = await tx.orm.public.Order.create({
        standId: stand.id,
        userId: users[index % users.length]!.id,
        ticketCode: `DEMO-${1001 + index}`,
        status,
        totalCents: lines.reduce(
          (total, { item, quantity }) => total + item.priceCents * quantity,
          0,
        ),
      });

      for (const { item, quantity } of lines) {
        await tx.orm.public.OrderItem.create({
          orderId: order.id,
          menuItemId: item.id,
          name: item.name,
          priceCents: item.priceCents,
          quantity,
        });
      }
    });
  }

  console.log(`Added ${statuses.length} orders to ${stand.name}`);
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  });
