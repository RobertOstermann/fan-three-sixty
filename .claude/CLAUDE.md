# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

A take-home interview project: a small web app that addresses a common
organizational challenge, deployed to a public URL. Don't limit the work to the
brief's two-hour target.

- [docs/requirements.md](../docs/requirements.md): the brief
- [docs/plan.md](../docs/plan.md): the checklist; update it as items are done

Prefer the simplest thing that demos well, including small touches that improve
it. Anything not needed for the demo goes under "Later" in the plan. Every decision should be explainable in the interview.

## Stack

- TanStack Start (React 19 with React Compiler, Vite, Nitro), TanStack Router
- tRPC 11 with TanStack Query, superjson, Zod 4
- Neon Postgres with Prisma 8 (release candidate)
- Neon Auth, proxied through `/api/auth`
- shadcn on Base UI, Tailwind CSS 4, lucide icons
- TanStack Form and Table, i18next, Zustand
- Node 24 (`.nvmrc`), npm only. Deploys to Vercel

## Commands

| Command                             | Use                                         |
| ----------------------------------- | ------------------------------------------- |
| `npm start`                         | Dev server on http://localhost:4000         |
| `npm run ts:check`                  | Type check                                  |
| `npm run lint` / `npm run fix`      | Lint, or fix                                |
| `npm run build`                     | Production build                            |
| `npm run codegen:translations`      | Regenerate translation resources            |
| `npm run db:emit`                   | Regenerate types after editing the contract |
| `npm run db:plan`                   | Create a migration                          |
| `npm run db:migrate`                | Apply migrations                            |
| `npm run db:role -- <email> <role>` | Set a person's role                         |

`npm run checks` runs type check, lint, translations, and audit, but prompts
interactively on warnings or failures, so run the commands individually.

## Layout

| Path                       | Contents                                    |
| -------------------------- | ------------------------------------------- |
| `src/router/routes`        | File-based pages and API routes             |
| `src/router/components`    | Error, pending, and 404                     |
| `src/router/utils`         | Route guards, page titles and link preview  |
| `src/server/trpc`          | `router.ts` (procedures), `trpc.ts` (base)  |
| `src/server/prisma`        | `contract.prisma` (schema), `db.ts`         |
| `src/server/access`        | Roles, impersonation, and permission checks |
| `src/components/shadcn`    | shadcn primitives                           |
| `src/components/custom`    | Shared app components                       |
| `src/components/tanstack`  | Form, table, and chart wrappers             |
| `src/helper`               | Non-component utilities and library setup   |
| `src/assets/locales/en-US` | Translations                                |

## Conventions

- Routes are folders, not dotted file names: `+page.tsx` is a folder's own
  page, `+layout.tsx` its layout, and `(group)` folders don't change the URL.
- Components for one section live in a `-components` folder (the router ignores
  the `-` prefix) in the closest route folder that covers every page using them.
  `src/components` is for what is shared across sections.
- Reuse an existing component before writing one or adding a dependency.
- Everything must be responsive. Build for phones first (fans order from them),
  and check every page and dialog at phone, tablet, and desktop widths.
- New pages set their tab title with `head: pageHead(key)`.
- Use the `@/` alias for imports. Types over interfaces. No `any`.
- Components are PascalCase files with named exports. No default exports.
- All user-facing strings are keys in `translation.json` (`pages.*`,
  `components.*`). Show them with `<Typography text={key}>`, using `as` instead
  of wrapping another element.
- Components in `src/components` take a `TranslationKey` for placeholders,
  labels, tooltips, and the like, and translate it themselves. Table headers are
  `meta.title`. Call `useTranslation` elsewhere only when code needs a plain
  string, such as for table search.
- `tKey` is only for values that would otherwise be unchecked, such as Zod
  messages. Prefer a `TranslationKey` type or `satisfies`.
- Use `<Button>`, `<Image>`, and `<Select>`, never the raw elements.
- Keep UI state in the URL whenever possible, as a route or a validated search
  param (`validateSearch`) in TanStack Router: pages, modes, tabs, filters,
  selected records, and open sheets. Use component state only for what should
  not survive a reload or be linkable.
- Forms use `useAppForm` from `@/helper/tanstack/tanstackFormHook`. Create and
  edit forms use `form.SheetForm` with the registered field components.
- Lists use `DataTable`. Show loading, empty, and error states.
- Data access goes through tRPC: `useTRPC()` with `queryOptions` and
  `mutationOptions`, then invalidate affected queries.
- Every procedure that reads or writes app data is a `protectedProcedure` with a
  Zod input. Take the user from `ctx.user`, never from the input.
- Check permissions against `ctx.view` (`adminProcedure`,
  `requireStandAccess`), never against the person's own role.
- Server secrets come from `process.env` (see `src/server/env.ts`). New ones go
  in `.env.example`. Never commit `.env`.
- Dependency versions are pinned exactly.
- The React Compiler handles memoization; don't add `useMemo` or `useCallback`
  by default.

## Status

- Real sign-in has been tested and works.

## Gotchas

- Prisma 8 differs from earlier versions. Check the installed package's types
  and docs before writing queries or schema, rather than relying on memory.
- Don't hand-edit generated files: `src/router/codegen`,
  `src/server/prisma/contract.d.ts` and `contract.json`, `src/types/image.ts`.
- Migrations use `DATABASE_URL` (direct); the app uses `DATABASE_URL_POOLED`.
