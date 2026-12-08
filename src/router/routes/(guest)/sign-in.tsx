import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { AuthPage } from "@/router/routes/(guest)/-components/AuthPage";

export const Route = createFileRoute("/(guest)/sign-in")({
  // Set when a social sign-in fails, or the account was deleted
  validateSearch: z.object({ error: z.string().optional() }),
  component: SignInPage,
});

function SignInPage() {
  const search = Route.useSearch();

  return (
    <AuthPage
      mode="sign_in"
      error={
        search.error === "removed"
          ? "removed"
          : search.error
            ? "social"
            : undefined
      }
    />
  );
}
