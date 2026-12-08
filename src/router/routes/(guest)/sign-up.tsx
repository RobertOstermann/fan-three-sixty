import { createFileRoute } from "@tanstack/react-router";

import { AuthPage } from "@/router/routes/(guest)/-components/AuthPage";

export const Route = createFileRoute("/(guest)/sign-up")({
  component: SignUpPage,
});

function SignUpPage() {
  return <AuthPage mode="sign_up" />;
}
