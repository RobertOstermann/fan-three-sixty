# Implementation Plan

This checklist tracks the items left to complete for the take home project.

See [requirements.md](./requirements.md) for the project overview. The target is
about two hours, so anything not needed for the demo goes under "Later".

## Done: skeleton

TanStack Start, tRPC with TanStack Query, Prisma 8 (release candidate), the Neon
Auth proxy with `protectedProcedure`, a sign-in page, bundled English
translations.

## 1. Check the skeleton

- [x] Home page in a browser: no console errors, theme survives reload
- [ ] Add `http://localhost:4000` as a trusted domain in Neon Auth, then sign up,
      reload, and sign out
- [ ] Resolve the `npm run audit` findings

## 2. Choose the app

- [ ] Pick the problem. Suggested: **help desk requests**.

## 3. Build the feature

- [ ] Replace the placeholder `Item` model in `contract.prisma`
- [ ] `npm run db:emit`, `npm run db:plan`, `npm run db:migrate` (no tables have
      been created yet)
- [ ] tRPC router with Zod inputs
- [ ] List with `DataTable`, create and edit with `SheetForm`
- [ ] Loading, empty, and error states

## 4. Deploy and finish

- [ ] Deploy to Vercel and set the `.env.example` variables
- [ ] Add the production URL as a trusted domain
- [ ] README: live URL, the problem, tradeoffs, and improvements

## Later

- Tests
- Additional languages
- Roles and permissions
- Server-side pagination and filtering
