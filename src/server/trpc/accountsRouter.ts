import { TRPCError } from "@trpc/server";
import { z } from "zod";

import {
  listAccounts,
  rememberAccount,
  switchAccount,
} from "@/server/accounts";
import { publicProcedure, router } from "./trpc";

/**
 * Switching between signed-in accounts. Public, since it only acts on the
 * sessions in the browser's own cookies.
 */
export const accountsRouter = router({
  list: publicProcedure.query(({ ctx }) =>
    listAccounts(ctx.request, ctx.responseHeaders),
  ),

  remember: publicProcedure.mutation(({ ctx }) =>
    rememberAccount(ctx.request, ctx.responseHeaders),
  ),

  switch: publicProcedure
    .input(z.object({ userId: z.string().min(1) }))
    .mutation(async ({ ctx, input }) => {
      const isSwitched = await switchAccount(
        ctx.request,
        ctx.responseHeaders,
        input.userId,
      );
      if (!isSwitched) throw new TRPCError({ code: "NOT_FOUND" });
    }),
});
