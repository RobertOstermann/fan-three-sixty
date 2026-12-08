import envCaster from "@niku/vite-env-caster";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import camelcase from "camelcase";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";
import { imageTypes } from "vite-plugin-image-types";
import svgr from "vite-plugin-svgr";

// https://vite.dev/config/
// eslint-disable-next-line import/no-default-export
export default defineConfig(({ mode }) => {
  // The third argument loads every variable, not only `VITE_` ones
  const env = loadEnv(mode, process.cwd(), "");

  // Server code reads secrets from `process.env`, which Vite does not fill.
  // In production the host provides them.
  for (const [key, value] of Object.entries(env)) {
    process.env[key] ??= value;
  }

  return {
    plugins: [
      tanstackStart({
        router: {
          // A folder's own page and layout
          indexToken: { regex: "\\+page" },
          routeToken: { regex: "\\+layout" },
        },
      }),
      nitro(),
      // Must come after `tanstackStart`
      viteReact({
        babel: {
          plugins: [["babel-plugin-react-compiler", { target: "19" }]],
        },
      }),
      tailwindcss(),
      svgr({
        include: "**/*.svg",
        svgrOptions: { exportType: "named", namedExport: "Svg" },
      }),
      envCaster({
        transformKey: (plainKey) => camelcase(plainKey.replace("VITE_", "")),
        declaration: "./src/types/global/vite-env.d.ts",
        exportName: "viteEnv",
        moduleName: "vite-env",
      }),
      imageTypes({
        eslintFormat: true,
        exportImageInformation: true,
        outputFile: "src/types/image.ts",
      }),
    ],
    resolve: { tsconfigPaths: true },
    server: { port: Number(env.PORT) || 4000 },
  };
});
