// To run: npm run codegen:translations
import chalk from "chalk";
import type { Linter } from "eslint";
import { ESLint } from "eslint";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const constantsFile = path.resolve(__dirname, "../../src/i18n/constants.ts");
const localesDir = path.resolve(__dirname, "../../src/assets/locales");
const typesFile = path.resolve(
  __dirname,
  "../../src/types/global/translations/translations.d.ts",
);

type FormatResult = {
  originalContent: string;
  formattedContent: string;
  messages: Linter.LintMessage[];
};

/**
 * Sync the i18n namespaces and translation key types with the files in the
 * `src/assets/locales` folder.
 *
 * Translations are loaded at runtime with `i18next-http-backend`, so no bundled
 * `resources` file is generated.
 */
async function generateTranslationResources(): Promise<void> {
  if (!fs.existsSync(localesDir)) {
    console.error(
      chalk.red.bold("Locales directory not found:"),
      chalk.yellow(localesDir),
    );
    process.exit(1);
  }

  const languageDirs = fs
    .readdirSync(localesDir)
    .filter((name) => fs.statSync(path.join(localesDir, name)).isDirectory())
    .sort();

  const allNamespaces = getAllNamespaces(languageDirs, localesDir);

  if (allNamespaces.length === 0) {
    console.error(
      chalk.red.bold("No namespace files were found in:"),
      chalk.yellow(localesDir),
    );
    process.exit(1);
  }

  await updateConstantsFile(allNamespaces);
  await updateTypesFile(allNamespaces);

  console.log(
    chalk.green.bold("Namespaces:"),
    chalk.grey(JSON.stringify(allNamespaces)),
  );
  console.log(
    chalk.green.bold("Types:"),
    chalk.grey(path.relative(process.cwd(), typesFile)),
  );
  console.log(
    chalk.green.bold("Locales:"),
    chalk.grey(languageDirs.length),
    "\n",
  );
}

/**
 * Update the namespaces array in `constants.ts`
 *
 * @param namespaces - Array of namespace names
 */
async function updateConstantsFile(namespaces: string[]): Promise<void> {
  const fileContent = fs.readFileSync(constantsFile, "utf8");
  const updatedNamespaces = `export const namespaces = [
    ${namespaces.map((ns) => `"${ns}"`).join(",\n  ")}
  ] as const;`;

  // Update the namespaces.
  const content = fileContent.replace(
    /export const namespaces = \[[\s\S]*?\] as const;/,
    updatedNamespaces,
  );

  const formattedContent = await formatContent(content, constantsFile);

  fs.writeFileSync(constantsFile, formattedContent.formattedContent, "utf8");
}

/**
 * Update the translations.d.ts file with all namespaces.
 *
 * @param namespaces - Array of namespace names
 */
async function updateTypesFile(namespaces: string[]): Promise<void> {
  const importLines = namespaces.map(
    (ns) => `import type ${ns} from "@locales/en-US/${ns}.json";`,
  );

  const resourcesLines = namespaces
    .map((ns) => `      ${ns}: typeof ${ns};`)
    .join("\n");

  const content = /* ts */ `
  /* AUTO-GENERATED FILE. DO NOT EDIT. */
  /* Run: npm run codegen:translations */

  import "i18next";
  import "react-i18next";

  import type { TFunction as ReactTFunction } from "react-i18next";

  ${importLines.join("\n")}

  declare module "i18next" {
    interface CustomTypeOptions {
      defaultNS: "translation";
      resources: {
        ${resourcesLines}
      };
    }

    export interface TFunction extends ReactTFunction {}
  }

  declare module "react-i18next" {
    interface CustomTypeOptions {
      defaultNS: "translation";
      resources: {
        ${resourcesLines}
      };
    }
  }
`;

  const formattedContent = await formatContent(content, typesFile);
  fs.writeFileSync(typesFile, formattedContent.formattedContent, "utf8");
}

/**
 * Get all namespaces for a language by listing *.json files in its locale
 * directory.
 *
 * @param languageDir - Path to the language directory
 *
 * @returns Array of namespace names (without .json)
 */
function getNamespaces(languageDir: string): string[] {
  return fs
    .readdirSync(languageDir)
    .filter((file) => file.endsWith(".json"))
    .map((file) => path.basename(file, ".json"))
    .sort();
}

/**
 * Get all unique namespaces from all language folders.
 *
 * @param languageDirs - Array of language directory names
 * @param localesDir - Path to the locales directory
 *
 * @returns Sorted array of unique namespaces
 */
function getAllNamespaces(
  languageDirs: string[],
  localesDir: string,
): string[] {
  const namespaces = new Set<string>();

  for (const language of languageDirs) {
    const languagePath = path.join(localesDir, language);
    getNamespaces(languagePath).forEach((ns) => namespaces.add(ns));
  }

  return Array.from(namespaces).sort();
}

/**
 * Format the string with ESLint
 *
 * @param content - Content to format
 * @param filePath - File path for ESLint context
 *
 * @returns The formatted result
 */
async function formatContent(
  content: string,
  filePath: string,
): Promise<FormatResult> {
  const eslint = new ESLint({ fix: true });

  // Lint and fix the code string
  const results = await eslint.lintText(content, { filePath });

  // Get the fixed code
  const fixedContent = results[0]?.output ?? content;

  return {
    originalContent: content,
    formattedContent: fixedContent,
    messages: results[0]?.messages ?? [],
  };
}

generateTranslationResources();
