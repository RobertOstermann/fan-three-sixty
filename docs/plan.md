# Implementation Plan

This checklist tracks the items left to complete for the take home project.

See [requirements.md](./requirements.md) for the project overview. Anything not
needed for the demo goes under "Later".

## The app: concession pre-ordering

Fans miss part of the event waiting in concession lines, and stands lose sales
to people who give up. Ticket holders pre-order from a stand and watch the
order's status until it is ready to pick up.

| Role     | Applies to | Can do                                                 |
| -------- | ---------- | ------------------------------------------------------ |
| Customer | Everyone   | Choose an active stand, order with a ticket, follow it |
| Staff    | One stand  | See the stand's orders, move them along                |
| Owner    | One stand  | Staff abilities, plus edit the stand, menu, and staff  |
| Admin    | The app    | Manage stands and users, plus all of the above         |

### Decisions

- **New users:** everyone who signs in starts as a customer. Nobody chooses
  their own role.
- **Granting roles:** the first admin is set directly in the database. Admins
  create stands and assign their owners; owners add their staff. People are added
  by email and must have signed in once.
- **Managing users:** admins see everyone who has signed in, change their admin
  access and stand role, and delete them. Admins cannot change or delete
  themselves: they already have full access, and so there is always an admin.
  Making someone the owner of a stand replaces its current owner.
- **Deleting users:** the person is archived (`deletedAt`), so their orders stay
  intact, loses their roles, and can no longer use the app. Their login stays in
  Neon Auth. `npm run db:role` restores them.
- **Names:** everyone can change their own name on the profile page. The app's
  `User` row owns it: it is copied from Neon Auth on first sign-in only. Orders
  show the current name.
- **Where roles live:** `User.isAdmin` is app-wide. Owner and staff are rows in
  `StandMember`.
- **One stand each:** a person is owner or staff of at most one stand
  (`StandMember.userId` is unique), and a stand has one owner. Deleting a stand
  removes its memberships. Anyone can still order as a customer.
- **View as:** a page lets people see and act as a lower role, and switch
  back to their own:

  | Highest role | Can view as                                          |
  | ------------ | ---------------------------------------------------- |
  | Admin        | A chosen owner, that stand's staff view, or customer |
  | Owner        | Staff of their stand, or customer                    |
  | Staff        | Customer                                             |

  The server enforces it: the browser sends the chosen view with each request,
  the server checks that the real user may use it, and permissions then follow
  the viewed role. Orders placed in customer view belong to the real user.

- **Tickets:** there is no ticketing system, so a ticket code is checked against
  a fixed demo list on the server (`DEMO-1001` to `DEMO-1010`) and saved on the order.
- **Items:** each item belongs to one stand and shows one of the clipart
  pictures in `public/assets/images/food`. No uploads.
- **Deleting:** stands and items are archived (`deletedAt`), so past orders stay
  intact. A stand with unfinished orders cannot be deleted.
- **Stand names:** unique among stands that are not deleted, ignoring case. A
  database index enforces it, and the forms check the name while it is typed.
- **Active stands:** customers only see stands that are active and not deleted.
- **Order lines:** the item name and price are copied onto the order, and the
  server calculates the total. Money is stored in cents.
- **Order status:** `pending` → `in_progress` → `completed`. Forward one
  step at a time; staff can move an order back to fix a mistake.
- **Changing orders:** staff can edit or delete an order until it is completed.
  Lines already ordered keep their price. Deleting removes the order for good.
- **Order visibility:** staff and owners see only their own stands' orders.
- **Updates:** no automatic updates yet; the staff queue has a refresh button.
- **Payment:** none; customers pay at pickup.

### Data model

| Model         | Fields                                                         |
| ------------- | -------------------------------------------------------------- |
| `User`        | id (from Neon Auth), email, name, isAdmin, deletedAt           |
| `StandMember` | standId, userId, role (`owner` or `staff`)                     |
| `Stand`       | id, name, isActive, deletedAt                                  |
| `MenuItem`    | id, standId, name, priceCents, image, deletedAt                |
| `Order`       | id, standId, userId, ticketCode, status, totalCents, createdAt |
| `OrderItem`   | id, orderId, menuItemId, name, priceCents, quantity            |

## Done: skeleton

TanStack Start, tRPC with TanStack Query, Prisma 8 (release candidate), the Neon
Auth proxy with `protectedProcedure`, a sign-in page, bundled English
and translations.

## 1. Check the skeleton

- [x] Home page in a browser: no console errors, theme survives reload
- [x] Add `http://localhost:4000` as a trusted domain in Neon Auth, then sign up,
      reload, and sign out

## 2. Foundation

- [x] Replace the placeholder `Item` model with the models above
- [x] `npm run db:emit`, `npm run db:plan`, `npm run db:migrate`
- [x] Create the `User` row on first sign-in
- [x] `adminProcedure`, plus stand-level checks for staff and owners
- [x] Server resolves the real user and the viewed role on each request
- [x] Role-aware navigation and route guards
- [x] "View as" page, clearing cached queries on each switch
- [x] Set the first admin: `npm run db:role -- <email> admin`

## 3. Admin and owner

- [x] Stands router: list, create, edit, activate, delete
- [x] Admin: stands page with `DataTable` and `SheetForm`, including the owner
- [x] Owner: edit their stand and activate it
- [x] Owner: add, edit, and remove menu items
- [x] Menu items show a clipart picture
- [x] Owner: fill an empty menu with sample items
- [x] Owner: add and remove staff by email
- [x] Admin: users page listing everyone and their roles
- [x] Admin: change a user's admin access and stand role
- [x] Admin: delete a user, who then can no longer use the app

## Also: switching accounts

- [x] Stay signed in as several accounts and switch between them

## Also: profile

- [x] Profile page to change your name, shown on your orders

## 4. Staff

- [x] Orders router: list by stand and status, move between statuses
- [x] Order queue for the user's stands, with a refresh button
- [x] Board layout, with drag and drop on wider screens
- [x] Admin: open any stand's queue from its page
- [x] Click an unfinished order to edit its items or delete it
- [x] Seed a few orders to build against, since customers come next

## 5. Customer

- [x] List active stands, then a stand's menu
- [x] Cart with quantities, ticket code, and place order
- [x] Server checks the ticket, the stand, and the items, and sets the prices
- [x] Order status page with a refresh button, limited to the customer's own orders
- [x] Clearer order tracking: progress steps, current and past orders

## 6. Deploy and finish

- [x] Loading, empty, and error states on every page
- [x] Update the logos and favicon
- [x] Deploy to Vercel and set the `.env.example` variables
- [x] Add the production URL as a trusted domain
- [x] README: live URL, the problem, tradeoffs, and improvements

## Later

- Uploading menu item pictures
- Stand locations (for now every stand is at the same venue and spot)
- Tests
- Additional languages
- Real ticket verification
- Payments
- Owning or working at more than one stand
- Email invitations for people who have not signed in yet
- Poll the staff queue and customer order status every 5 seconds
- Pickup times, notifications, and push updates
- Inventory and sold-out items
- Server-side pagination and filtering
