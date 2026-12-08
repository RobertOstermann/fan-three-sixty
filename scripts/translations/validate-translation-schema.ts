import chalk from "chalk";
import { execSync } from "child_process";
import { Command } from "commander";
import fs from "fs";
import { Validator } from "jsonschema";
import path from "path";

import { helpConfig } from "../utilities/commander";

const program = new Command()
  .name("validate-translation-schema")
  .configureHelp(helpConfig)
  .description(
    "Generates translation schemas and validates every locale's namespace " +
      "JSON files against them, reporting any missing namespaces or schema " +
      "violations.",
  )
  .option(
    "-v, --verbose",
    "display detailed validation errors for invalid schemas",
    false,
  )
  .parse();

const options = program.opts<{ verbose: boolean }>();
const isVerbose = options.verbose;

// Run schema generation first
try {
  execSync("node scripts/translations/generate-translation-schema.ts", {
    stdio: "inherit",
  });
  console.log();
} catch {
  console.error(chalk.red.bold("Failed to generate translation schemas."));
  process.exit(1);
}

const localesDir = path.resolve("src/assets/locales");
const schemasDir = path.resolve("config/translations");

const locales = fs
  .readdirSync(localesDir)
  .filter((name) => fs.statSync(path.join(localesDir, name)).isDirectory());

const namespaces = fs
  .readdirSync(schemasDir)
  .filter((file) => file.endsWith(".schema.json"))
  .map((file) => file.replace(".schema.json", ""));

// Load each namespace's schema once and reuse it across all locales, instead
// of shelling out to the `jsonschema` CLI per locale/namespace pair.
const schemas = new Map(
  namespaces.map((ns) => [
    ns,
    JSON.parse(
      fs.readFileSync(path.join(schemasDir, `${ns}.schema.json`), "utf-8"),
    ) as object,
  ]),
);

const validator = new Validator();
let failed = false;

for (const locale of locales) {
  console.log(chalk.gray.bold(locale));

  for (const ns of namespaces) {
    const schema = schemas.get(ns);
    const translationPath = path.join(localesDir, locale, `${ns}.json`);
    const relativeTranslationPath = path.relative(
      process.cwd(),
      translationPath,
    );

    if (!schema || !fs.existsSync(translationPath)) {
      failed = true;
      console.log(
        chalk.bold.red("\tx"),
        chalk.bold.red(locale),
        chalk.gray("/"),
        chalk.bold.red(ns),
        chalk.gray(`(${relativeTranslationPath}):`),
        chalk.red(`missing namespace`),
      );
      continue;
    }

    const data = JSON.parse(fs.readFileSync(translationPath, "utf-8"));
    const result = validator.validate(data, schema, {
      nestedErrors: isVerbose,
    });

    if (result.valid) {
      console.log(
        chalk.green("\t✔"),
        chalk.bold(locale),
        chalk.gray("/"),
        chalk.bold(ns),
        chalk.gray(`(${relativeTranslationPath})`),
      );
      continue;
    }

    failed = true;
    console.log(
      chalk.bold.red("\tx"),
      chalk.bold.red(locale),
      chalk.gray("/"),
      chalk.bold.red(ns),
      chalk.gray(`(${relativeTranslationPath}):`),
      chalk.red("invalid schema"),
    );

    if (isVerbose) {
      printValidationErrors(result.errors);
    }
  }
}

if (failed) {
  process.exit(1);
}

/** Prints `jsonschema` validation errors as an indented, readable block. */
function printValidationErrors(errors: { stack: string }[]): void {
  if (errors.length === 0) {
    console.error(chalk.gray("\t↳ reason:"), chalk.gray("(no details)"));
    return;
  }

  console.error(chalk.bold.red("\t↳ reason:"));
  for (const error of errors) {
    console.error(chalk.gray(`\t   ${error.stack}`));
  }
}
