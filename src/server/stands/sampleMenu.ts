import type { FoodImage } from "./foodImages";

/** A starter menu, so a new stand isn't a blank page */
export const SAMPLE_MENU: {
  name: string;
  priceCents: number;
  image: FoodImage;
}[] = [
  { name: "Hot Dog", priceCents: 600, image: "hot-dog" },
  { name: "Cheeseburger", priceCents: 950, image: "burger" },
  { name: "Nachos", priceCents: 800, image: "nachos" },
  { name: "Popcorn", priceCents: 550, image: "popcorn" },
  { name: "Soda", priceCents: 450, image: "soda" },
];
