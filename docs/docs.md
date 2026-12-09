# Project guide

A short tour of the parts of the project and why each is there. The root
[README](../README.md) covers what the app does and how to run it.

- [task/requirements.md](task/requirements.md): the brief
- [task/plan.md](task/plan.md): the checklist and decisions

## TanStack Start and Router

The framework. One app renders the pages (server first, then in the browser) and
serves the API. Pages are files in `src/router/routes`, and the router generates
`src/router/codegen` from them. UI state such as tabs, filters, and open sheets
lives in the URL as validated search params, so it survives a reload and can be
linked. Vite builds it, and Nitro packages the server for Vercel.

## tRPC

The API between browser and server, with no separate REST layer. Procedures are
in `src/server/trpc`, and the browser calls them through TanStack Query, with
types shared both ways. Every procedure validates its input with Zod, takes the
user from the session (never from the input), and checks permissions on the
server.

## Neon Postgres

The database, hosted by Neon. There are two connection strings:

- `DATABASE_URL` is a direct connection, used for migrations.
- `DATABASE_URL_POOLED` goes through Neon's pooler, used by the app, so many
  short-lived serverless requests don't exhaust connections.

## Prisma

Defines the schema and talks to the database. This project uses Prisma 8 (a
release candidate), which works differently from earlier versions:

- The schema is `src/server/prisma/contract.prisma`.
- `npm run db:emit` turns it into `contract.json` and `contract.d.ts` (also run
  by `npm install`). Don't edit those by hand.
- `npm run db:plan` writes a migration into `migrations/`, and
  `npm run db:migrate` applies it. A new database needs `db:migrate` once.
- Queries go through `db.orm.public.<Model>` in `src/server/prisma/db.ts`.

## Neon Auth

Handles sign-up and sign-in (email and password, or Google). It owns passwords
and sessions. The app owns everything else about a person.

- The browser talks to Neon Auth through the app's own `/api/auth` proxy
  (`src/server/auth.ts`), so the session cookie is first party and the server
  can read it. `NEON_AUTH_COOKIE_SECRET` signs those cookies.
- On each request the server reads the session, then creates the app's `User`
  row on first sign-in (`src/server/access/viewer.ts`). The `User` row owns the
  name and role, and Neon Auth's copy is only used the first time.
- `http://localhost:4000` must be a trusted domain in the Neon console for
  local sign-in to work.

## Roles and permissions

Roles aren't stored as such. A person is an admin (a flag on `User`), or an
owner or staff member of one stand (a `StandMember` row), or a customer
otherwise. `src/server/access` works out their **view**, and every permission
check uses the view, so impersonating someone changes what you can do.

Admins can impersonate anyone who is not an admin, and owners can impersonate
their staff. The target is kept in a cookie, and the real person is still the
one acting, so it is safe to demo every role from one account.

## Forms, tables, and text

- **Forms:** TanStack Form with Zod, through `useAppForm` and `form.SheetForm`.
- **Lists:** TanStack Table, through `DataTable`, with loading, empty, and error
  states.
- **Text:** every user-facing string is a key in
  `src/assets/locales/en-US/translation.json`, shown with `<Typography>`.
  `npm run codegen:translations` regenerates the typed resources.

## UI

shadcn components built on Base UI, styled with Tailwind CSS 4, with lucide
icons. Built for phones first. Shared components are in `src/components`, and
a section's own components live beside its routes in a `-components` folder.

## Deployment

Vercel hosts the app and Neon hosts the database and sign-in. Environment
variables are listed in `.env.example`. Migrations are not run on deploy, so run
`npm run db:migrate` against the database when the schema changes.
