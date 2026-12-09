import "dotenv/config";

import {
  defineConfig as ormConfig,
  postgres18,
  postgresDriver,
} from "@prisma/orm-postgres/config";
import { definePrismaConfig } from "prisma/config";

// eslint-disable-next-line import/no-default-export
export default definePrismaConfig({
  orm: ormConfig({
    contract: {
      path: "./src/server/prisma/contract.prisma",
      requiredCapabilities: [...postgres18, ...postgresDriver],
    },
    // The direct (unpooled) connection, which migrations need
    // (`verify-full` is what `sslmode=require` already means, minus a warning)
    db: {
      connection: process.env["DATABASE_URL"]?.replace(
        "sslmode=require",
        "sslmode=verify-full",
      ),
    },
  }),
});
