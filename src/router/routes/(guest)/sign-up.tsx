import { createFileRoute } from "@tanstack/react-router";

import { AuthPage } from "@/router/routes/(guest)/-components/AuthPage";
import { pageHead } from "@/router/utils/seo";

export const Route = createFileRoute("/(guest)/sign-up")({
  head: pageHead("pages.sign_in.sign_up"),
  component: SignUpPage,
});

function SignUpPage() {
  return <AuthPage mode="sign_up" />;
}
