import { createFileRoute } from "@tanstack/react-router";

import { AuthPage } from "@/components/layout/AuthPage";

export const Route = createFileRoute("/sign-up")({ component: SignUpPage });

function SignUpPage() {
  return <AuthPage mode="sign_up" />;
}
