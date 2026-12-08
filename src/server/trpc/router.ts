import { getViewer, isRemoved } from "@/server/access/viewer";
import { accountsRouter } from "./accountsRouter";
import { customerRouter } from "./customerRouter";
import { ordersRouter } from "./ordersRouter";
import { profileRouter } from "./profileRouter";
import { standRouter } from "./standRouter";
import { standsRouter } from "./standsRouter";
import { publicProcedure, router } from "./trpc";
import { usersRouter } from "./usersRouter";
import { viewAsRouter } from "./viewAsRouter";

export const appRouter = router({
  accounts: accountsRouter,
  /** The signed-in person and their view, or `null` */
  me: publicProcedure.query(({ ctx }) =>
    getViewer(ctx.request, ctx.responseHeaders),
  ),
  /** Why a signed-in person has no view */
  isRemoved: publicProcedure.query(({ ctx }) =>
    isRemoved(ctx.request, ctx.responseHeaders),
  ),
  customer: customerRouter,
  orders: ordersRouter,
  profile: profileRouter,
  stand: standRouter,
  stands: standsRouter,
  users: usersRouter,
  viewAs: viewAsRouter,
});

export type AppRouter = typeof appRouter;
