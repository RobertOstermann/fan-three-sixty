import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { z } from "zod";

import { LegalLinks } from "@/components/custom/LegalLinks";
import { Button } from "@/components/shadcn/ui/button";
import { Divider } from "@/components/shadcn/ui/custom/divider";
import { authClient } from "@/helper/auth";
import { useAppForm } from "@/helper/tanstack/tanstackFormHook";
import { useTranslation } from "@/i18n/hooks";

export const Route = createFileRoute("/sign-in")({
  // Set when a social sign-in fails and returns here
  validateSearch: z.object({ error: z.string().optional() }),
  component: SignInPage,
});

const schema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

function SignInPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const search = Route.useSearch();
  const [isSignUp, setIsSignUp] = useState(false);
  const [error, setError] = useState<string>();

  const signInWithGoogle = async () => {
    setError(undefined);

    // Leaves the page for Google when it succeeds
    const result = await authClient.signIn.social({
      provider: "google",
      callbackURL: `${window.location.origin}/auth/callback`,
      errorCallbackURL: `${window.location.origin}/sign-in?error=social`,
    });

    if (result.error) setError(result.error.message);
  };

  const form = useAppForm({
    defaultValues: { email: "", password: "" },
    validators: { onSubmit: schema },
    onSubmit: async ({ value }) => {
      setError(undefined);

      const result = isSignUp
        ? await authClient.signUp.email({
            ...value,
            name: value.email,
          })
        : await authClient.signIn.email(value);

      if (result.error) {
        setError(result.error.message);
        return;
      }

      await navigate({ to: "/" });
    },
  });

  const title = isSignUp ? "pages.sign_in.sign_up" : "pages.sign_in.title";

  return (
    <main className="mx-auto flex max-w-sm flex-col gap-4 p-8">
      <h1 className="text-2xl font-semibold">{t(title)}</h1>

      {search.error && (
        <p role="alert" className="text-sm text-destructive">
          {t("pages.sign_in.social_error")}
        </p>
      )}

      <Button variant="outline" onClick={() => void signInWithGoogle()}>
        {t("pages.sign_in.google")}
      </Button>

      <Divider label="pages.sign_in.or" />

      <form.AppForm>
        {/* eslint-disable-next-line react/forbid-elements */}
        <form
          className="flex flex-col gap-4"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void form.handleSubmit();
          }}
        >
          <form.AppField
            name="email"
            children={(field) => (
              <field.TextField label="pages.sign_in.email" />
            )}
          />
          <form.AppField
            name="password"
            children={(field) => (
              <field.PasswordField label="pages.sign_in.password" />
            )}
          />

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <form.SubmitButton status={undefined}>{t(title)}</form.SubmitButton>
        </form>
      </form.AppForm>

      <Button variant="link" onClick={() => setIsSignUp((value) => !value)}>
        {t(
          isSignUp ? "pages.sign_in.have_account" : "pages.sign_in.no_account",
        )}
      </Button>

      <LegalLinks />
    </main>
  );
}
