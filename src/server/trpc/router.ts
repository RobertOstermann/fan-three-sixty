import { getViewer } from "@/server/access/viewer";
import { publicProcedure, router } from "./trpc";

export const appRouter = router({
  /** The signed-in person and their view, or `null` */
  me: publicProcedure.query(({ ctx }) =>
    getViewer(ctx.request, ctx.responseHeaders),
  ),
});

export type AppRouter = typeof appRouter;
