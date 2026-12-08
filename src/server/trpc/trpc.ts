import { initTRPC, TRPCError } from "@trpc/server";
import superjson from "superjson";

import { getSessionUser } from "@/server/auth";

export function createContext(request: Request, responseHeaders: Headers) {
  return { request, responseHeaders };
}

const t = initTRPC
  .context<ReturnType<typeof createContext>>()
  .create({ transformer: superjson });

export const router = t.router;
export const publicProcedure = t.procedure;

/** A procedure that requires a signed-in user, available as `ctx.user`. */
export const protectedProcedure = t.procedure.use(async ({ ctx, next }) => {
  const user = await getSessionUser(ctx.request, ctx.responseHeaders);
  if (!user) throw new TRPCError({ code: "UNAUTHORIZED" });

  return next({ ctx: { ...ctx, user } });
});
