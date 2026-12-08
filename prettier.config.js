import tailwindConfig from "@ostermann/prettier-config/tailwind";

/**
 * @type {import("prettier").Config &
 *   import("prettier-plugin-jsdoc").Options &
 *   import("prettier-plugin-tailwindcss").PluginOptions}
 */
const config = {
  ...tailwindConfig,
  /** Plugins */
  plugins: [
    "prettier-plugin-jsdoc",
    "prettier-plugin-tailwindcss",
    "prettier-plugin-packagejson",
  ],
  // Jsdoc setup
  jsdocCapitalizeDescription: false,
  jsdocSeparateReturnsFromParam: true,
  // Tailwind Setup
  tailwindStylesheet: "./src/styles.css",
};

// eslint-disable-next-line import/no-default-export
export default config;
