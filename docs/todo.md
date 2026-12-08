# Cleanup

Found by scanning imports and reading the app code. Run `npm run ts:check`,
`npm run lint`, and `npm run build` after each deletion, since some of these
came from the starter template and may be referenced by config.

## Unused code to delete

- [x] Files nothing imported (form sections, read-only details, tabs, charts,
      file encode/download, router path type, `profile.png`)
- [x] Nine unused form field components, with the shadcn calendar, checkbox,
      textarea, and multi-select, and the date and phone helpers
- [x] `DataTable` download and column visibility features, and the
      multi-select filter
- [x] Unused exports in `helper/utilities.ts`, `types/utilities.ts`,
      `fieldItems.ts`, and `i18n`
- [x] Unused dependencies: `react-error-boundary`, `zod-empty`, `dotenv-cli`,
      both devtools, `react-compiler-runtime`, `react-compiler-healthcheck`,
      `@tanstack/charts`, `@daypicker/react`, `date-fns`, `libphonenumber-js`.
      Kept `pg`, `@types/pg`, `typescript`, `@prisma/orm-framework`, and
      `@prisma/orm-target-postgres`: Prisma and `typescript-eslint` need them
      as peers.
- [x] `vite-env`: nothing read it, so the `envCaster` plugin,
      `@niku/vite-env-caster`, and `camelcase` are gone
- [x] Template scripts `ts:check:old` and `compiler:check`
- [x] Unused translation keys

## Duplicated code to simplify

### Server

- [x] One `idSchema` and `idParamSchema` (`src/server/ids.ts`)
- [x] `menuItems(tx, standId)` and `toMenuItem` (`server/stands/menuItems.ts`)
      for the menu query and the `FoodImage` cast. The cast in
      `customerRouter.order` stays: it reads the image through the order line.
- [x] `totalCents(lines)` (`server/orders/orderTotal.ts`), used on the server,
      in the seed script, and in the checkout, cart, and order sheet
- [x] One `orderLinesSchema`. Placing an order now sends `menuItemId` rather
      than `itemId`, like editing one does.
- [x] `makeOwner` (`server/stands/standOwner.ts`) for both owner changes
- [x] `findPeople()` (`server/users/findPeople.ts`) for the three people lists
- [x] One `readCookies` (`server/cookies.ts`)
- [x] `run(main)` (`scripts/utilities/run.ts`) for the two scripts

### Client

- [x] `formatPrice` everywhere prices are shown
- [x] `WIDE_ONLY_META` and `ACTIONS_META` in `helper/tanstack/tanstackTable.ts`
- [x] `useLastDefined` (`helper/useLastDefined.ts`) for content kept while a
      sheet closes
- [x] `useConfirm` (`components/custom/dialog/useConfirm.ts`) for the four
      delete confirmations
- [x] `RefreshButton` moved to `components/custom` and used by the queue
- [x] Field hints use the fields' `description` prop, which now shows under
      the label rather than under the input
- [x] `FormSheetMessage` for the sheets' "not found" and error text
- [x] `saveErrorText` in `StandNameField.tsx` for the name taken toast
- [x] `OrderCard`'s back button is an `IconButton`
- [x] Breadcrumbs use `components.breadcrumb.*`, and the refresh button
      `components.refresh`

## Small fixes

- [x] `.github/workflows/pull_request_checks.yml` uses `actions/checkout@v7`
      in both jobs
- [x] The README's scripts table lists `db:role`; `db:seed-orders` was
      removed
