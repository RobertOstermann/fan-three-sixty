import { getViewer } from "@/server/access/viewer";
import { accountsRouter } from "./accountsRouter";
import { customerRouter } from "./customerRouter";
import { impersonateRouter } from "./impersonateRouter";
import { ordersRouter } from "./ordersRouter";
import { profileRouter } from "./profileRouter";
import { standRouter } from "./standRouter";
import { standsRouter } from "./standsRouter";
import { publicProcedure, router } from "./trpc";
import { usersRouter } from "./usersRouter";

export const appRouter = router({
  accounts: accountsRouter,
  /** The signed-in person and their view, or why there is none */
  me: publicProcedure.query(({ ctx }) =>
    getViewer(ctx.request, ctx.responseHeaders),
  ),
  customer: customerRouter,
  orders: ordersRouter,
  profile: profileRouter,
  stand: standRouter,
  stands: standsRouter,
  users: usersRouter,
  impersonate: impersonateRouter,
});

export type AppRouter = typeof appRouter;
