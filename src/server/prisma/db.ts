import postgres from "@prisma/orm-postgres/runtime";
import { contractFromJson } from "@prisma/orm-postgres/static";

import { requireEnv } from "@/server/env";
import type { Contract } from "./contract.d";
import contractJson from "./contract.json" with { type: "json" };

// Neon URLs say `sslmode=require`, which the driver treats as `verify-full` but
// warns about. Asking for `verify-full` keeps the same checks without the warning.
const url = (
  process.env["DATABASE_URL_POOLED"] ?? requireEnv("DATABASE_URL")
).replace("sslmode=require", "sslmode=verify-full");

export const db = postgres({
  contract: contractFromJson<Contract>(contractJson),
  url,
});
