export type ImagePath =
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
