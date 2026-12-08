import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";

import { getViewer } from "@/server/access/viewer";

export function createContext(request: Request, responseHeaders: Headers) {
  return { request, responseHeaders };
}

const t = initTRPC
  .context<ReturnType<typeof createContext>>()
  .create({ transformer: superjson });

export const router = t.router;
export const publicProcedure = t.procedure;

/**
 * A procedure that requires a signed-in user. `ctx.user` and `ctx.view` are who
 * the request acts as; `ctx.actor` is who signed in, for impersonation only.
 */
export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  const { viewer } = await getViewer(ctx.request, ctx.responseHeaders);
  if (!viewer) throw new TRPCError({ code: "UNAUTHORIZED" });

  const { user, view, actor } = viewer;

  return next({ ctx: { ...ctx, user, view, actor } });
});

export const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
  if (ctx.view.role !== "admin") throw new TRPCError({ code: "FORBIDDEN" });

  return next();
});
