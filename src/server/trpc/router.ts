import { getViewer, isRemoved } from "@/server/access/viewer";
import { standRouter } from "./standRouter";
import { standsRouter } from "./standsRouter";
import { publicProcedure, router } from "./trpc";
import { usersRouter } from "./usersRouter";

export const appRouter = router({
  /** The signed-in person and their view, or `null` */
  me: publicProcedure.query(({ ctx }) =>
    getViewer(ctx.request, ctx.responseHeaders),
  ),
  /** Why a signed-in person has no view */
  isRemoved: publicProcedure.query(({ ctx }) =>
    isRemoved(ctx.request, ctx.responseHeaders),
  ),
  stand: standRouter,
  stands: standsRouter,
  users: usersRouter,
});

export type AppRouter = typeof appRouter;
