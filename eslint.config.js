import {
  baseConfig,
  tailwindConfig,
  tanstackRouterConfig,
} from "@ostermann/eslint-config";
import { defineConfig, globalIgnores } from "eslint/config";
import tailwindPlugin from "eslint-plugin-better-tailwindcss";
import checkFilePlugin from "eslint-plugin-check-file";
import importPlugin from "eslint-plugin-import";
import reactHooksPlugin from "eslint-plugin-react-hooks";
import simpleImportSortPlugin from "eslint-plugin-simple-import-sort";
import tsdocPlugin from "eslint-plugin-tsdoc";

const restrictedImports = {
  paths: [
    {
      name: "@/helper/tanstack/tanstackQuery",
      importNames: ["queryClient"],
      message: "Please use 'useQueryClient' or 'context.queryClient'",
    },
    {
      name: "@tanstack/react-form",
      importNames: ["useForm"],
      message: "Please use 'useAppForm'",
    },
    {
      name: "usehooks-ts",
      importNames: ["useDebounceCallback", "useDebounceValue"],
      message: "Please use the import from 'use-debounce' instead",
    },
  ],
  patterns: [
    {
      regex: "@radix-ui/*",
      message:
        "The @radix-ui imports should only be used in the src/components/shadcn folder",
    },
  ],
};

export default defineConfig(
  globalIgnores([
    "node_modules",
    "scripts",
    ".output",
    ".claude",
    "src/routeTree.gen.ts",
    "src/server/prisma/contract.d.ts",
  ]),
  {
    extends: [baseConfig, tanstackRouterConfig, tailwindConfig()],
  },
  {
    plugins: {
      import: importPlugin,
      "react-hooks": reactHooksPlugin,
      tsdoc: tsdocPlugin,
      "simple-import-sort": simpleImportSortPlugin,
      "better-tailwindcss": tailwindPlugin,
      "check-file": checkFilePlugin,
    },
    files: ["**/*.ts", "**/*.tsx"],
    extends: [],
    settings: {
      react: {
        version: "detect",
      },
    },
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
        ecmaFeatures: {
          jsx: true,
        },
      },
    },
    rules: {
      // react
      "react/forbid-elements": [
        "error",
        {
          forbid: [
            {
              element: "button",
              message: "Use the <Button> component instead of <button>",
            },
            {
              element: "form",
              message:
                "Use the <form.Form> component from Tanstack Form instead of <form>",
            },
            {
              element: "img",
              message:
                "Use the <Image> component instead of <img> for type-safe images",
            },
            {
              element: "select",
              message:
                "Use the <Select> or <MultiSelect> component instead of <select>",
            },
          ],
        },
      ],
      "react/jsx-boolean-value": [
        "error",
        "never",
        { assumeUndefinedIsFalse: false },
      ],
    },
  },
  // Rules for all js/ts files
  {
    files: ["**/*.js", "**/*.jsx", "**/*.ts", "**/*.tsx"],
    plugins: {},
    languageOptions: {
      sourceType: "module",
    },
    rules: {
      // no-restricted-imports
      "no-restricted-imports": [
        "error",
        {
          ...restrictedImports,
        },
      ],
    },
  },
  // Disable filename conventions
  {
    files: ["src/routes/**/*", "src/router.tsx"],
    rules: {
      // check-file
      "check-file/filename-naming-convention": "off",
    },
  },
  // Disable certain rules for shadcn components
  {
    files: ["src/components/shadcn/**/*"],
    rules: {
      "no-restricted-imports": "off",
      "react/forbid-elements": "off",
    },
  },
);
