import { z } from "zod";

import { protectedProcedure, publicProcedure, router } from "./trpc";

export const appRouter = router({
  health: publicProcedure.query(() => ({ ok: true, time: new Date() })),
  greeting: publicProcedure
    .input(z.object({ name: z.string().min(1).max(50) }))
    .query(({ input }) => ({ message: `Hello, ${input.name}!` })),
  me: protectedProcedure.query(({ ctx }) => ({
    email: ctx.user.email,
    name: ctx.user.name,
  })),
});

export type AppRouter = typeof appRouter;
