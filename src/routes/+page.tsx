import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { BellRing, ShoppingBag, Store } from "lucide-react";

import { LegalLinks } from "@/components/custom/LegalLinks";
import { ThemeController } from "@/components/custom/ThemeController";
import { Logo } from "@/components/images/Logo";
import { Button } from "@/components/shadcn/ui/button";
import { Card, CardContent } from "@/components/shadcn/ui/card";
import { ROLE_PAGES } from "@/helper/view";
import { useTranslation } from "@/i18n/hooks";

export const Route = createFileRoute("/")({
  // Signed-in people go straight to their role's first page
  beforeLoad: async ({ context }) => {
    const viewer = await context.queryClient.query(
      context.trpc.me.queryOptions(undefined, { staleTime: 0 }),
    );
    if (viewer) throw redirect({ to: ROLE_PAGES[viewer.view.role][0] });

    // Signing in lands here, so say why a deleted account goes nowhere
    const isRemoved = await context.queryClient.query(
      context.trpc.isRemoved.queryOptions(undefined, { staleTime: 0 }),
    );
    if (isRemoved) {
      throw redirect({ to: "/sign-in", search: { error: "removed" } });
    }
  },
  component: HomePage,
});

const STEPS = [
  { key: "choose", Icon: Store },
  { key: "order", Icon: ShoppingBag },
  { key: "pick_up", Icon: BellRing },
] as const;

function HomePage() {
  const { t } = useTranslation();

  return (
    <div className="flex min-h-svh flex-col bg-linear-to-b from-navy-100 via-transparent to-transparent dark:from-popcorn-300/20">
      <header className="flex items-center justify-between gap-2 px-4 py-3 sm:px-8">
        <div className="flex items-center gap-2 font-semibold">
          <Logo className="size-8" />
          {t("pages.home.title")}
        </div>
        <ThemeController variant="button" />
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-12 px-4 py-12 text-center">
        <div className="flex flex-col items-center gap-6">
          <Logo className="size-24 drop-shadow-xl" />
          <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-6xl">
            {t("pages.home.headline")}
          </h1>
          <p className="max-w-xl text-lg text-balance text-muted-foreground">
            {t("pages.home.description")}
          </p>
          <Button
            size="lg"
            nativeButton={false}
            render={<Link to="/sign-in" />}
          >
            {t("pages.home.cta")}
          </Button>
        </div>

        <ol className="grid w-full gap-4 sm:grid-cols-3">
          {STEPS.map(({ key, Icon }) => (
            <li key={key}>
              <Card className="h-full">
                <CardContent className="flex flex-col items-center gap-2">
                  <Icon aria-hidden className="size-8 text-cherry-500" />
                  <h2 className="font-semibold">
                    {t(`pages.home.steps.${key}.title`)}
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    {t(`pages.home.steps.${key}.description`)}
                  </p>
                </CardContent>
              </Card>
            </li>
          ))}
        </ol>
      </main>

      <footer className="flex justify-center px-4 py-6">
        <LegalLinks />
      </footer>
    </div>
  );
}
