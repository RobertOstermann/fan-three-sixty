import i18next from "@/i18n";
import type { TranslationKey } from "@/i18n/constants";

/** Where the app is deployed. Link previews need absolute addresses */
const SITE_URL = "https://fan-three-sixty.vercel.app";

/** The app's description and link preview, for the root route */
export function siteMeta() {
  const title = i18next.t("seo.title");
  const description = i18next.t("seo.description");
  const imageDescription = i18next.t("components.logo.alt");

  return [
    { title },
    { name: "description", content: description },
    { property: "og:type", content: "website" },
    { property: "og:url", content: SITE_URL },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:image", content: `${SITE_URL}/favicon-512x512.png` },
    { property: "og:image:alt", content: imageDescription },
    // The logo is square, so the small card rather than the wide one
    { name: "twitter:card", content: "summary" },
  ];
}

/** A page's own tab title, for its route's `head` */
export function pageHead(key: TranslationKey) {
  return () => ({
    meta: [{ title: i18next.t("seo.page_title", { page: i18next.t(key) }) }],
  });
}
