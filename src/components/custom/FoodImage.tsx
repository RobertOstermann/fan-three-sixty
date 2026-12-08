import { cn } from "cn";

import { Image } from "@/components/images/Image";
import type { FoodImage as FoodImageName } from "@/server/stands/foodImages";
import { foodImagePath } from "@/server/stands/foodImages";

/**
 * A menu item's picture, on a light tile so its outlines show in both themes.
 * Decorative: the item's name is always beside it.
 */
export function FoodImage(props: { image: FoodImageName; className?: string }) {
  const { image, className } = props;

  return (
    <span
      className={cn(
        "flex size-12 shrink-0 items-center justify-center rounded-lg bg-navy-100 p-1",
        className,
      )}
    >
      <Image src={foodImagePath(image)} alt="" className="size-full" />
    </span>
  );
}
