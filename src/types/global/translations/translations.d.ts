/* AUTO-GENERATED FILE. DO NOT EDIT. */
/* Run: npm run codegen:translations */

import "i18next";
import "react-i18next";

import type { TFunction as ReactTFunction } from "react-i18next";
import type language from "@locales/en-US/language.json";
import type translation from "@locales/en-US/translation.json";

declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: {
      language: typeof language;
      translation: typeof translation;
    };
  }

  export interface TFunction extends ReactTFunction {}
}

declare module "react-i18next" {
  interface CustomTypeOptions {
    defaultNS: "translation";
    resources: {
      language: typeof language;
      translation: typeof translation;
    };
  }
}
