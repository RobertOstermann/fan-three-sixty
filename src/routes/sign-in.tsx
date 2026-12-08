import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { AuthPage } from "@/components/layout/AuthPage";

export const Route = createFileRoute("/sign-in")({
  // Set when a social sign-in fails and returns here
  validateSearch: z.object({ error: z.string().optional() }),
  component: SignInPage,
});

function SignInPage() {
  const search = Route.useSearch();

  return <AuthPage mode="sign_in" hasSocialError={Boolean(search.error)} />;
}
