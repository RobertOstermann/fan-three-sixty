# FanThreeSixty Take Home Project

A small web application that addresses a common organizational challenge. See
[docs/requirements.md](./docs/requirements.md) for the brief and
[docs/plan.md](./docs/plan.md) for what is left to do.

> **Status:** the skeleton runs. The app itself has not been chosen yet.

## Stack

| Area      | Choice                                                                 |
| --------- | ---------------------------------------------------------------------- |
| Framework | [TanStack Start](https://tanstack.com/start) (React, Vite)             |
| API       | [tRPC](https://trpc.io) with [TanStack Query](https://tanstack.com/query) |
| Database  | [Neon](https://neon.com) Postgres with [Prisma](https://www.prisma.io) |
| Auth      | [Neon Auth](https://neon.com/docs/auth/overview)                       |
| UI        | [shadcn](https://ui.shadcn.com) (Base UI), Tailwind CSS                |
| Forms     | [TanStack Form](https://tanstack.com/form) with Zod                    |
| Tables    | [TanStack Table](https://tanstack.com/table)                           |

Reference: the
[TanStack Start + tRPC example](https://tanstack.com/start/latest/docs/framework/react/examples/with-trpc-react-query).

## Getting Started

Requires the Node.js version in [.nvmrc](./.nvmrc) and npm.

```bash
npm run setup   # checks Node, installs dependencies, creates .env
npm start       # dev server on http://localhost:4000
```

Fill in `.env` with the values from the Neon console. See
[.env.example](./.env.example).

## Structure

| Path                  | Contents                                        |
| --------------------- | ----------------------------------------------- |
| `src/routes`          | Pages, plus the `/api/trpc` and `/api/auth` APIs |
| `src/server/trpc`     | tRPC procedures                                 |
| `src/server/prisma`   | Prisma contract (schema) and database client    |
| `src/server/auth.ts`  | Neon Auth proxy and session check               |
| `src/components`      | shadcn, form, table, and shared components      |
| `src/assets/locales`  | Translations                                    |
| `public/assets`       | Images                                          |

Users sign in with Google or with email and password. The browser talks to Neon Auth through the app's `/api/auth` proxy, so the
session cookie is first party and `protectedProcedure` can verify it on the
server.

Prisma 8 is a release candidate, so its packages are pinned to exact versions.

## Scripts

| Command              | Description                                   |
| -------------------- | --------------------------------------------- |
| `npm start`          | Start the dev server                          |
| `npm run build`      | Build for production                          |
| `npm run preview`    | Run the production build                      |
| `npm run checks`     | Type check, lint, and audit                   |
| `npm run fix`        | Fix lint issues                               |
| `npm run db:emit`    | Regenerate types after editing the contract   |
| `npm run db:plan`    | Create a migration from contract changes      |
| `npm run db:migrate` | Apply pending migrations                      |
