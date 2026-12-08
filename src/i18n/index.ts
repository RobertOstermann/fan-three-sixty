import { initReactI18next } from "react-i18next";
import language from "@locales/en-US/language.json";
import translation from "@locales/en-US/translation.json";
import i18next from "i18next";

import { LOCALES } from "@/i18n/languages";
import { defaultNamespaces, namespaces } from "./constants";

// Resources are bundled so the server and the browser render the same text.
i18next.use(initReactI18next).init({
  lng: "en-US",
  supportedLngs: LOCALES,
  fallbackLng: "en-US",
  resources: { "en-US": { language, translation } },
  ns: namespaces,
  defaultNS: defaultNamespaces,
  initAsync: false,
  // React escapes what it renders, so escaping here would show `&#39;` for `'`
  interpolation: { escapeValue: false },
});

// eslint-disable-next-line import/no-default-export
export default i18next;
