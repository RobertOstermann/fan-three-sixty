import type { ImagePath } from "@/types/image";

/** The clipart a menu item can show, in `public/assets/images/food` */
export const FOOD_IMAGES = [
  "popcorn",
  "hot-dog",
  "burger",
  "pizza",
  "nachos",
  "pretzel",
  "fries",
  "soda",
  "water",
  "lemonade",
  "ice-cream",
  "cotton-candy",
] as const;

export type FoodImage = (typeof FOOD_IMAGES)[number];

export const foodImagePath = (image: FoodImage): ImagePath =>
  `/assets/images/food/${image}.svg`;
