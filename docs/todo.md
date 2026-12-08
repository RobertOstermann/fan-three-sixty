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

- [ ] The id schema `z.number().int().positive()` is redefined in
      `standRouter`, `standsRouter`, `ordersRouter`, `customerRouter`, and
      `orderSchema`. Share one `idSchema`. Likewise the route param parser
      `z.coerce.number().int().positive().catch(0)` in `admin/$standId`,
      `order/$standId`, and `order/status/$orderId`.
- [ ] "A stand's menu items that are not deleted"
      (`MenuItem.where({ standId }).where(deletedAt.isNull())`) appears in
      `standRouter` (twice), `ordersRouter` (twice), `customerRouter` (twice),
      and `scripts/seed-orders.ts`. Add an `activeMenu(tx, standId)` helper
      next to `findStand`.
- [ ] Order totals are summed the same way in `customerRouter.placeOrder`,
      `ordersRouter.update`, `seed-orders.ts`, `CheckoutForm`,
      `order/$standId.tsx`, and `OrderSheet`. Add a `totalCents(lines)` helper
      in `server/orders`.
- [ ] The order line schema (quantity `1..MAX_QUANTITY`, no repeated items) is
      written twice: `placeOrderSchema` and `ordersRouter.update`. Share it.
- [ ] Owner replacement is implemented twice: `setOwner` in `standsRouter`
      and the `standRole === "owner"` branch of `usersRouter.setRole`.
- [ ] "Users who are not deleted, with their stand membership" is loaded and
      joined by hand in `usersRouter.list`, `standsRouter.people`, and
      `viewAsRouter.people`. One shared query helper.
- [ ] `item.image as FoodImage` casts in `standRouter.get`,
      `customerRouter.menu`, and `customerRouter.order`. One mapper, or type
      the column as an enum in the contract.
- [ ] Cookie parsing is written twice: `readCookie` in `access/viewer.ts` and
      `readCookies` in `server/accounts.ts`.
- [ ] `scripts/seed-orders.ts` and `scripts/set-role.ts` repeat the
      `main().then(exit).catch(print)` wrapper.

### Client

- [ ] Prices: `OrderCard`, `OrderSheet` (`formatCents`), and `StandTables`
      call `Utilities.formatNumber(cents / 100, …)` instead of `formatPrice`.
- [ ] Table column meta repeated per file: `WIDE_ONLY` (in `CompletedOrders`,
      `StandsTable`, `view-as.tsx`) and the actions column's
      `{ className: "ps-0", columnClassName: "ps-0" }` (in `CompletedOrders`,
      `StandTables`, `StandsTable`, `UsersTable`). Export both from
      `helper/tanstack/tanstackTable.ts`.
- [ ] "Remembered, so the sheet keeps its content while it animates closed"
      state is written by hand in `StandManager`, `StandFormSheet`,
      `UserRoleSheet`, `OrderSheet`, and `order/$standId.tsx`. A
      `useLastDefined(value)` hook would replace each.
- [ ] Delete confirmations repeat the same `deleting` + `isConfirmOpen` +
      close-on-settle wiring in `admin/+page.tsx`, `admin/users.tsx`,
      `OrderQueue`, and `StandManager`. A small `useConfirm` hook or a wrapper
      around `ConfirmDialog` would cover all four.
- [ ] `OrderQueue` builds its own refresh button, duplicating
      `order/-components/RefreshButton`. Move `RefreshButton` to
      `components/custom` and use it in both places.
- [ ] The field hint
      `<Typography className="-mt-4 ps-2 text-sm text-muted-foreground" …>`
      appears four times (`StandSheets`, `StandFormSheet`, `UserRoleSheet`,
      `CheckoutForm`). Make it a `description` prop on the field components or
      a `FieldHint` component.
- [ ] Sheet "not found" messages repeat
      `<Typography className="p-4 text-muted-foreground" …>` in four sheets.
      Give `FormSheet` a `notFound` prop or a small component.
- [ ] The stand name error toast (`NAME_TAKEN` → `name_taken`) is mapped twice,
      in `StandDetailsForm` and `StandFormSheet`.
- [ ] `OrderCard`'s back button rebuilds `IconButton` (icon, `aria-label`,
      `title`). Use `IconButton`.
- [ ] The customer pages use `pages.manage.breadcrumb` and
      `pages.manage.back` for their breadcrumbs. Move these to a shared key
      such as `components.breadcrumb.*`.

## Small fixes

- [ ] `.github/workflows/pull_request_checks.yml` uses `actions/checkout@v4`
      in one job and `@v7` in the other.
- [ ] The README's scripts table is missing `db:role` and `db:seed-orders`.
