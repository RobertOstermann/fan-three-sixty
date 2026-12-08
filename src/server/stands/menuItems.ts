import type { Tx } from "./findStand";
import type { FoodImage } from "./foodImages";

/** A stand's menu: its items that are not deleted, by name */
export const menuItems = (tx: Pick<Tx, "orm">, standId: number) =>
  tx.orm.public.MenuItem.where({ standId })
    .where((item) => item.deletedAt.isNull())
    .orderBy((item) => item.name.asc());

/** A menu item as the pages show it */
export const toMenuItem = (item: {
  id: number;
  name: string;
  priceCents: number;
  image: string;
}) => ({
  id: item.id,
  name: item.name,
  priceCents: item.priceCents,
  // The schema only accepts food images, so the column only holds them
  image: item.image as FoodImage,
});
