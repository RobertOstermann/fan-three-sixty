import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, UserRound } from "lucide-react";
import { z } from "zod";

import { LegalLinks } from "@/components/custom/LegalLinks";
import { ThemeController } from "@/components/custom/ThemeController";
import { Typography } from "@/components/custom/Typography";
import { Logo } from "@/components/images/Logo";
import { Button } from "@/components/shadcn/ui/button";
import { Card, CardContent } from "@/components/shadcn/ui/card";
import { Divider } from "@/components/shadcn/ui/custom/divider";
import { authClient } from "@/helper/auth";
import { useAppForm } from "@/helper/tanstack/tanstackFormHook";
import { useAccounts } from "@/helper/useAccounts";

const schema = z.object({
  email: z.email(),
  password: z.string().min(8),
});

type Props = {
  mode: "sign_in" | "sign_up";
  /** Why the person was sent here */
  error?: "social" | "removed";
};

/** The shared card of the sign-in and create-account pages. */
export function AuthPage({ mode, error: reason }: Props) {
  const navigate = useNavigate();
  const isSignUp = mode === "sign_up";
  const [error, setError] = useState<string>();
  const { accounts, switchTo } = useAccounts();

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
    <div className="flex min-h-svh flex-col bg-linear-to-b from-navy-100 via-transparent to-transparent dark:from-popcorn-300/20">
      <header className="flex items-center justify-between gap-2 px-4 py-3 sm:px-8">
        <Button variant="ghost" nativeButton={false} render={<Link to="/" />}>
          <ArrowLeft aria-hidden className="rtl:rotate-180" />
          <Typography text="pages.legal.home" />
        </Button>
        <ThemeController variant="button" />
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-6">
        <Card className="w-full max-w-sm shadow-lg">
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col items-center gap-2 text-center">
              <Logo className="size-16" />
              <Typography as="h1" className="text-2xl font-bold" text={title} />
              <Typography
                as="p"
                className="text-sm text-muted-foreground"
                text="pages.sign_in.subtitle"
              />
            </div>

            {reason && (
              <p role="alert" className="text-sm text-destructive">
                <Typography
                  text={
                    reason === "removed"
                      ? "pages.sign_in.removed"
                      : "pages.sign_in.social_error"
                  }
                />
              </p>
            )}

            {!isSignUp && accounts.length > 0 && (
              <>
                <div className="flex flex-col gap-2">
                  {accounts.map((account) => (
                    <Button
                      key={account.id}
                      variant="outline"
                      onClick={() => switchTo(account.id)}
                    >
                      <UserRound aria-hidden />
                      <Typography
                        className="truncate"
                        text="components.accounts.continue_as"
                        textOptions={{
                          email: account.email,
                        }}
                      />
                    </Button>
                  ))}
                </div>
                <Divider label="pages.sign_in.or" />
              </>
            )}

            <form.AppForm>
              {/* eslint-disable-next-line react/forbid-elements */}
              <form
                className="flex flex-col gap-2"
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

                <form.Subscribe selector={(state) => state.isSubmitting}>
                  {(isSubmitting) => (
                    <form.SubmitButton
                      status={isSubmitting ? "pending" : "idle"}
                    >
                      <Typography text={title} />
                    </form.SubmitButton>
                  )}
                </form.Subscribe>
              </form>
            </form.AppForm>

            <Divider label="pages.sign_in.or" />

            <Button variant="outline" onClick={() => void signInWithGoogle()}>
              <Typography text="pages.sign_in.google" />
            </Button>

            <Button
              variant="link"
              nativeButton={false}
              render={<Link to={isSignUp ? "/sign-in" : "/sign-up"} />}
            >
              <Typography
                text={
                  isSignUp
                    ? "pages.sign_in.have_account"
                    : "pages.sign_in.no_account"
                }
              />
            </Button>
          </CardContent>
        </Card>
      </main>

      <footer className="flex justify-center px-4 py-6">
        <LegalLinks />
      </footer>
    </div>
  );
}
