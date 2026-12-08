# Cleanup, round two

A second pass after the first cleanup. Items are ordered by how much they help
within each section.

## Improvements

- [x] The viewer is looked up once per request (`getViewer` keeps it per
      `Request`), so a batch of tRPC calls or a server-rendered page checks
      the session once
- [x] `me` returns `{ viewer, isRemoved }`; the `isRemoved` procedure is gone
- [x] `isNameAvailable` asks the database for the name (`ilike`, with `%` and
      `_` escaped) instead of loading every stand
- [x] `standsRouter.list` looks owners up in a `Map`
- [x] `ensureUser` lowercases the email once
- [x] `db.ts` uses `requireEnv` for `DATABASE_URL`
- [x] The setup action reads the Node version from `.nvmrc`

## Unused code to delete

- [x] `TanstackQuery` class (kept `createQueryClient`)
- [x] `helper/utilities.ts` and `helper/compare.ts`; `formatPrice` uses
      `Intl.NumberFormat` directly
- [x] `toSortedItems`, `RawNumberField`, `withForm`, `withFieldGroup`
- [x] `FormSheet` multi-step sheets and the `badge`, `skeleton`, and
      `discardDescription` props (and the description option of
      `useDiscardChanges` and `DiscardChangesDialog`)
- [x] `DataTable` expanded rows, server-side mode, row hover and highlight,
      `header` (and `DataCardHeader`), `scrollAreaClassName`, `meta`, custom
      page sizes, `features={false}`, the row count label, the `dateString`
      sort, and `toFilterOptions`
- [x] `dayjs.extend(utc)`
- [x] `languages()`, its `Language` type, and `regionLabel`
- [x] The `usehooks-ts` and `@radix-ui` lint restrictions and the
      `@radix-ui/*` editor setting

## Worth deciding

These work, but were built for more than the app does. Removing them is
simpler; keeping them is fine if they are part of the demo.

- [ ] Translation tooling for other languages: `generate-translations.ts`,
      `generate-translation-schema.ts`, `validate-translation-schema.ts`, and
      the CI "Translation Checks" job. With only `en-US`, the validation checks
      English against a schema made from English. Additional languages are
      under "Later" in the plan.
- [ ] Right-to-left support (`TextDirectionProvider`, `shadcn/ui/direction`,
      `rtl:` classes) for an English-only app.
- [ ] `ramda` is used for one `mergeDeepLeft` in `persistStore.ts`.
- [ ] Explicit invalidations that the query client's default (every mutation
      invalidates every query after 0.5 s) already covers, such as the delete
      in `OrderQueue`. The move's immediate invalidation is still worth
      keeping, since it corrects the optimistic update sooner.

## Docs

- [ ] `docs/plan.md` still lists "Seed a few orders to build against", whose
      script was removed. Note that it was removed, or leave it as history.
