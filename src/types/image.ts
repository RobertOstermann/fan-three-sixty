export type ImagePath =
  | "/assets/images/food/burger.svg"
  | "/assets/images/food/cotton-candy.svg"
  | "/assets/images/food/fries.svg"
  | "/assets/images/food/hot-dog.svg"
  | "/assets/images/food/ice-cream.svg"
  | "/assets/images/food/lemonade.svg"
  | "/assets/images/food/nachos.svg"
  | "/assets/images/food/pizza.svg"
  | "/assets/images/food/popcorn.svg"
  | "/assets/images/food/pretzel.svg"
  | "/assets/images/food/soda.svg"
  | "/assets/images/food/water.svg"
  | "/assets/images/profile.png"
  | "/favicon-192x192.png"
  | "/favicon-512x512.png"
  | "/favicon.ico"
  | "/favicon.svg";

export type ImageFile = {
  title: string;
  path: ImagePath | (string & {});
  aspectRatio: string;
};

const ImageFiles: Record<ImagePath, ImageFile> = {
  "/assets/images/food/burger.svg": {
    title: "burger.svg",
    path: "/assets/images/food/burger.svg",
    aspectRatio: "64/64",
  },
  "/assets/images/food/cotton-candy.svg": {
    title: "cotton-candy.svg",
    path: "/assets/images/food/cotton-candy.svg",
    aspectRatio: "64/64",
  },
  "/assets/images/food/fries.svg": {
    title: "fries.svg",
    path: "/assets/images/food/fries.svg",
    aspectRatio: "64/64",
  },
  "/assets/images/food/hot-dog.svg": {
    title: "hot-dog.svg",
    path: "/assets/images/food/hot-dog.svg",
    aspectRatio: "64/64",
  },
  "/assets/images/food/ice-cream.svg": {
    title: "ice-cream.svg",
    path: "/assets/images/food/ice-cream.svg",
    aspectRatio: "64/64",
  },
  "/assets/images/food/lemonade.svg": {
    title: "lemonade.svg",
    path: "/assets/images/food/lemonade.svg",
    aspectRatio: "64/64",
  },
  "/assets/images/food/nachos.svg": {
    title: "nachos.svg",
    path: "/assets/images/food/nachos.svg",
    aspectRatio: "64/64",
  },
  "/assets/images/food/pizza.svg": {
    title: "pizza.svg",
    path: "/assets/images/food/pizza.svg",
    aspectRatio: "64/64",
  },
  "/assets/images/food/popcorn.svg": {
    title: "popcorn.svg",
    path: "/assets/images/food/popcorn.svg",
    aspectRatio: "64/64",
  },
  "/assets/images/food/pretzel.svg": {
    title: "pretzel.svg",
    path: "/assets/images/food/pretzel.svg",
    aspectRatio: "64/64",
  },
  "/assets/images/food/soda.svg": {
    title: "soda.svg",
    path: "/assets/images/food/soda.svg",
    aspectRatio: "64/64",
  },
  "/assets/images/food/water.svg": {
    title: "water.svg",
    path: "/assets/images/food/water.svg",
    aspectRatio: "64/64",
  },
  "/assets/images/profile.png": {
    title: "profile.png",
    path: "/assets/images/profile.png",
    aspectRatio: "36/36",
  },
  "/favicon-192x192.png": {
    title: "favicon-192x192.png",
    path: "/favicon-192x192.png",
    aspectRatio: "192/192",
  },
  "/favicon-512x512.png": {
    title: "favicon-512x512.png",
    path: "/favicon-512x512.png",
    aspectRatio: "512/512",
  },
  "/favicon.ico": {
    title: "favicon.ico",
    path: "/favicon.ico",
    aspectRatio: "256/256",
  },
  "/favicon.svg": {
    title: "favicon.svg",
    path: "/favicon.svg",
    aspectRatio: "512/512",
  },
};

export { ImageFiles };
