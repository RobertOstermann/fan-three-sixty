import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";

import { ApiCall } from "@/components/custom/ApiCall";
import { LegalLinks } from "@/components/custom/LegalLinks";
import { ThemeController } from "@/components/custom/ThemeController";
import { Button } from "@/components/shadcn/ui/button";
import { authClient } from "@/helper/auth";
import { useTRPC } from "@/helper/trpc";
import { useTranslation } from "@/i18n/hooks";

export const Route = createFileRoute("/")({ component: HomePage });

function HomePage() {
  const { t } = useTranslation();
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  // Disabled, so each one only runs when its button is clicked
  const health = useQuery(
    trpc.health.queryOptions(undefined, { enabled: false }),
  );
  const greeting = useQuery(
    trpc.greeting.queryOptions({ name: "FanThreeSixty" }, { enabled: false }),
  );
  const me = useQuery(
    trpc.me.queryOptions(undefined, { enabled: false, gcTime: 0 }),
  );
  const session = authClient.useSession();

  return (
    <main className="mx-auto flex max-w-md flex-col items-start gap-4 p-8">
      <h1 className="text-2xl font-semibold">{t("pages.home.title")}</h1>
      <p>{t("pages.home.description")}</p>

      {session.data ? (
        <>
          <p>
            {t("pages.home.signed_in_as", { email: session.data.user.email })}
          </p>
          <Button
            onClick={async () => {
              await authClient.signOut();
              queryClient.removeQueries(trpc.me.queryFilter());
            }}
          >
            {t("pages.home.sign_out")}
          </Button>
        </>
      ) : (
        <Button nativeButton={false} render={<Link to="/sign-in" />}>
          {t("pages.sign_in.title")}
        </Button>
      )}

      <ApiCall name="health" query={health} />
      <ApiCall name="greeting" query={greeting} />
      <ApiCall name="me" query={me} />

      <ThemeController variant="button" />
      <LegalLinks />
    </main>
  );
}
