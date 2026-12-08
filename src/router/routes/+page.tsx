import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { BellRing, ShoppingBag, Store } from "lucide-react";

import { LegalLinks } from "@/components/custom/LegalLinks";
import { ThemeController } from "@/components/custom/ThemeController";
import { Typography } from "@/components/custom/Typography";
import { Logo } from "@/components/images/Logo";
import { Button } from "@/components/shadcn/ui/button";
import { Card, CardContent } from "@/components/shadcn/ui/card";
import { ROLE_PAGES } from "@/helper/view";

export const Route = createFileRoute("/")({
  // Signed-in people go straight to their role's first page
  beforeLoad: async ({ context }) => {
    const { viewer, isRemoved } = await context.queryClient.query(
      context.trpc.me.queryOptions(undefined, { staleTime: 0 }),
    );
    if (viewer) throw redirect({ to: ROLE_PAGES[viewer.view.role][0] });

    // Signing in lands here, so say why a deleted account goes nowhere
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
  return (
    <div className="flex min-h-svh flex-col bg-linear-to-b from-navy-100 via-transparent to-transparent dark:from-popcorn-300/20">
      <header className="flex items-center justify-between gap-2 px-4 py-3 sm:px-8">
        <div className="flex items-center gap-2 font-semibold">
          <Logo className="size-8" />
          <Typography text="pages.home.title" />
        </div>
        <ThemeController variant="button" />
      </header>

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center gap-12 px-4 py-12 text-center">
        <div className="flex flex-col items-center gap-6">
          <Logo className="size-24 drop-shadow-xl" />
          <Typography
            as="h1"
            className="text-4xl font-bold tracking-tight text-balance sm:text-6xl"
            text="pages.home.headline"
          />
          <Typography
            as="p"
            className="max-w-xl text-lg text-balance text-muted-foreground"
            text="pages.home.description"
          />
          <Button
            size="lg"
            nativeButton={false}
            render={<Link to="/sign-in" />}
          >
            <Typography text="pages.home.cta" />
          </Button>
        </div>

        <ol className="grid w-full gap-4 sm:grid-cols-3">
          {STEPS.map(({ key, Icon }) => (
            <li key={key}>
              <Card className="h-full">
                <CardContent className="flex flex-col items-center gap-2">
                  <Icon aria-hidden className="size-8 text-cherry-500" />
                  <Typography
                    as="h2"
                    className="font-semibold"
                    text={`pages.home.steps.${key}.title`}
                  />
                  <Typography
                    as="p"
                    className="text-sm text-muted-foreground"
                    text={`pages.home.steps.${key}.description`}
                  />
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
