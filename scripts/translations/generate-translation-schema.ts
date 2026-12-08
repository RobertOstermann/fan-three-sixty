// To run the script: npm run codegen:translations:schema
import chalk from "chalk";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const locale = process.argv[2] || "en-US";
const baseDir = path.resolve(__dirname, "../../src/assets/locales", locale);

const configDir = path.resolve(__dirname, "../../config/translations");
if (!fs.existsSync(configDir)) fs.mkdirSync(configDir, { recursive: true });

type JsonStringSchema = { type: "string" };

type JsonObjectSchema = {
  type: "object";
  $schema?: string;
  title?: string;
  additionalProperties: false;
  required: string[];
  properties: Record<string, JsonSchema>;
};

type JsonSchema = JsonStringSchema | JsonObjectSchema;

/** Build a JSON schema for a translation object. */
function buildSchema(value: unknown): JsonSchema {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    const keys = Object.keys(value).sort();
    const obj: JsonObjectSchema = {
      type: "object",
      additionalProperties: false,
      required: keys,
      properties: {},
    };
    for (const k of keys) {
      obj.properties[k] = buildSchema((value as Record<string, unknown>)[k]);
    }
    return obj;
  }
  return { type: "string" };
}

// Find all namespaces (all .json files) in the locale directory
const namespaceFiles = fs
  .readdirSync(baseDir)
  .filter((file) => file.endsWith(".json"))
  .sort();

if (namespaceFiles.length === 0) {
  console.error(
    chalk.red.bold("No namespace JSON files found in:"),
    chalk.yellow(baseDir),
  );
  process.exit(1);
}

for (const nsFile of namespaceFiles) {
  const ns = path.basename(nsFile, ".json");
  const input = path.join(baseDir, nsFile);
  const output = path.join(configDir, `${ns}.schema.json`);

  if (!fs.existsSync(input)) {
    console.error(chalk.red.bold("Input file not found:"), chalk.yellow(input));
    continue;
  }

  const data = JSON.parse(fs.readFileSync(input, "utf8"));
  const rootKeys = Object.keys(data).sort();

  const schema: JsonSchema = {
    type: "object",
    $schema: "http://json-schema.org/draft-07/schema",
    title: `Translations: ${ns}`,
    additionalProperties: false,
    required: rootKeys,
    properties: {},
  };

  for (const k of rootKeys) {
    schema.properties[k] = buildSchema(data[k]);
  }

  fs.writeFileSync(output, JSON.stringify(schema, null, 2) + "\n");
  console.log(
    chalk.green.bold("Schema: "),
    chalk.grey(path.relative(process.cwd(), output)),
  );
}
