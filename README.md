# FanThreeSixty Take Home Project

Concession pre-ordering for event venues.

**Live app: https://fan-three-sixty.vercel.app**

## The problem

Fans miss part of the event waiting in concession lines, and stands lose sales to
people who give up. Here, fans order from a stand ahead of time and
follow the order until it is ready to pick up. Stand staff work through a queue
of incoming orders.

## Try it

1. Sign up with email and password, or with Google. New users are customers.
2. Choose a stand and add items to your order.
3. Check out. Your order gets a ticket code automatically.
4. Follow the order on its status page. Payment happens at pickup.

The other roles are granted by someone with access, so nobody can choose their
own. Admins create stands and assign owners, and owners add their staff.

| Role     | Can do                                                            |
| -------- | ----------------------------------------------------------------- |
| Customer | Order from an open stand, and follow it                           |
| Staff    | Work their stand's order queue, and edit or delete orders         |
| Owner    | Also manage their stand, its menu and staff, and open or close it |
| Admin    | Manage all stands and users, including any stand's menu and queue |

Everyone, whatever their role, can also order for themselves.

## Features

- **Order queue:** a board of pending, in progress, and ready orders. Drag cards
  between columns on wider screens, or use tabs on phones. Cards move at once,
  and completed orders are listed separately.
- **Order tracking:** progress steps for each order, with current and past
  orders.
- **Stand setup:** clipart menu pictures, and a sample menu to fill an empty one.
- **Impersonate:** admins can use the app as anyone who is not an admin, and
  owners as one of their staff. Handy for demoing every role from one account.
- **Accounts:** stay signed in to several and switch between them, and change
  your name on the profile page.
- **Comfort:** light and dark themes, and customizable keyboard shortcuts.

## How it works

One TypeScript app serves both the pages and the API:

- **Interface:** file-based routes in `src/router/routes`, built for phones first.
  Pages, tabs, filters, open sheets, and the cart live in the URL, so they
  survive a reload.
- **Service:** tRPC procedures in `src/server/trpc` validate input with Zod and
  check permissions on the server.
- **Data:** Postgres, with `User`, `Stand`, `StandMember`, `MenuItem`, `Order`,
  and `OrderItem`. The schema is in `src/server/prisma/contract.prisma`.
- **Sign-in:** the browser talks to Neon Auth through the app's `/api/auth`
  proxy, so the session cookie is first party and the server can verify it.
- **Deployment:** Vercel for the app, Neon for the database and sign-in.
  Migrations are applied separately with `npm run db:migrate`.

An order moves from `pending` to `in_progress`, `ready`, and `completed` (picked
up), one step at a time. Staff can move it back to fix a mistake.

## Decisions and tradeoffs

The brief suggests two hours. I went past that to build the whole ordering loop
with all four roles, and cut these corners:

| Decision                                | Tradeoff                                                |
| --------------------------------------- | ------------------------------------------------------- |
| No event ticket needed to order         | Anyone who signs up can order                           |
| Pay at pickup                           | No-shows cost the stand                                 |
| Refresh buttons instead of live updates | Simple, but staff and customers must ask for news       |
| Clipart menu pictures                   | No file storage, but no real photos                     |
| One stand per owner or staff member     | Simpler permissions, less flexible                      |
| People are added by email               | They must have signed in once                           |
| Prisma 8 release candidate              | Newer API with some risk of change; versions are pinned |

Some things were worth doing properly:

- The server sets prices and totals, and each order keeps a copy of the item
  names and prices, so menu changes don't rewrite history.
- Stands, menu items, and users are archived rather than deleted, so past orders
  stay intact.
- Database indexes enforce one owner per stand and unique stand names.
- An order moves only from the status the caller saw, so two staff members can't
  advance it twice.

## What I would improve

With more time, roughly in this order:

1. More tests (only the role rules have any), starting with order changes, and
   running them in CI.
2. Live order updates and a "ready for pickup" notification.
3. Payments and event ticket verification.
4. Sold-out items and pickup times.
5. For scale: paginate and filter on the server, and rate limit ordering.
6. Stand locations, photo uploads, email invitations, and more languages.

## Stack

| Area      | Choice                                                                    |
| --------- | ------------------------------------------------------------------------- |
| Framework | [TanStack Start](https://tanstack.com/start) (React, Vite)                |
| API       | [tRPC](https://trpc.io) with [TanStack Query](https://tanstack.com/query) |
| Database  | [Neon](https://neon.com) Postgres with [Prisma](https://www.prisma.io)    |
| Auth      | [Neon Auth](https://neon.com/docs/auth/overview)                          |
| UI        | [shadcn](https://ui.shadcn.com) (Base UI), Tailwind CSS                   |
| Forms     | [TanStack Form](https://tanstack.com/form) with Zod                       |
| Tables    | [TanStack Table](https://tanstack.com/table)                              |
| Drag/drop | [dnd kit](https://dndkit.com)                                             |
| Text      | [i18next](https://www.i18next.com)                                        |

## Getting Started

Requires the Node.js version in [.nvmrc](./.nvmrc), npm, and a Neon project with
Auth enabled.

```bash
npm install                # also generates the database types
cp .env.example .env       # then fill in the values from the Neon console
npm run db:migrate         # create the tables
npm start                  # dev server on http://localhost:4000
```

In the Neon console, add `http://localhost:4000` as a trusted domain for Auth.
Then sign up in the app and make yourself the first admin:

```bash
npm run db:role -- <email> admin
```

On macOS, `npm run setup` can instead install the right Node.js version with asdf
and Homebrew, install dependencies, and create `.env`.

## Structure

| Path                 | Contents                                                       |
| -------------------- | -------------------------------------------------------------- |
| `src/router`         | Router setup, pages, plus the `/api/trpc` and `/api/auth` APIs |
| `src/server/trpc`    | tRPC routers                                                   |
| `src/server/access`  | Roles, impersonation, and permission checks                    |
| `src/server`         | Also auth, and order, stand, and user logic                    |
| `src/server/prisma`  | Prisma contract (schema) and database client                   |
| `src/components`     | shadcn, form, table, and shared components                     |
| `src/assets/locales` | Translations                                                   |
| `migrations`         | Database migrations                                            |
| `docs`               | The brief and the implementation plan                          |

## Scripts

| Command                             | Description                                  |
| ----------------------------------- | -------------------------------------------- |
| `npm start`                         | Start the dev server                         |
| `npm run build`                     | Build for production                         |
| `npm run preview`                   | Run the production build                     |
| `npm run checks`                    | Type check, lint, translations, and audit    |
| `npm run fix`                       | Fix lint issues                              |
| `npx vitest run`                    | Run the tests                                |
| `npm run codegen:translations`      | Regenerate translation resources             |
| `npm run db:emit`                   | Regenerate types after editing the contract  |
| `npm run db:plan`                   | Create a migration from contract changes     |
| `npm run db:migrate`                | Apply pending migrations                     |
| `npm run db:role -- <email> <role>` | Set a person's role, such as the first admin |

Pull requests run the type check, lint, and translation checks, plus an audit
when dependencies change.
