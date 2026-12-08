import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import type { inferRouterOutputs } from "@trpc/server";

import { pageHead } from "@/router/utils/seo";

import { LoadError } from "@/components/custom/LoadError";
import { PageHeader } from "@/components/custom/PageHeader";
import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import { DataTable } from "@/components/tanstack/table/DataTable";
import { DataTableSkeleton } from "@/components/tanstack/table/DataTableSkeleton";
import { TanstackTable, WIDE_ONLY_META } from "@/helper/tanstack/tanstackTable";
import { useTRPC } from "@/helper/trpc";
import { switchImpersonation } from "@/helper/view";
import { useTranslation } from "@/i18n/hooks";
import type { AppRouter } from "@/server/trpc/router";

export const Route = createFileRoute("/_user/impersonate")({
  // Open while impersonating, so there is always a way back
  beforeLoad: ({ context }) => {
    if (!context.viewer.canImpersonate) throw redirect({ to: "/" });
  },
  head: pageHead("components.impersonate.title"),
  component: ImpersonatePage,
});

type Person = inferRouterOutputs<AppRouter>["impersonate"]["people"][number];

const columnHelper = TanstackTable.createColumnHelper<Person>();

function ImpersonatePage() {
  const { viewer } = Route.useRouteContext();
  const { t } = useTranslation();
  const trpc = useTRPC();
  const people = useQuery(trpc.impersonate.people.queryOptions());

  const columns = [
    columnHelper.accessor("name", {
      meta: { title: "pages.impersonate.name" },
      cell: ({ row: { original } }) => (
        <div className="flex flex-col">
          <span className="font-medium">{original.name}</span>
          <span className="text-xs text-muted-foreground">
            {original.email}
          </span>
          <Typography
            className="text-xs text-muted-foreground md:hidden"
            text={`components.impersonate.roles.${original.role}`}
          />
        </div>
      ),
    }),
    columnHelper.accessor(
      (person) => t(`components.impersonate.roles.${person.role}`),
      {
        id: "role",
        meta: { ...WIDE_ONLY_META, title: "pages.impersonate.role" },
      },
    ),
    columnHelper.accessor("standName", {
      meta: { ...WIDE_ONLY_META, title: "pages.impersonate.stand" },
    }),
    columnHelper.display({
      id: "actions",
      meta: { title: "pages.impersonate.actions", titleHidden: true },
      cell: ({ row: { original } }) => {
        const isCurrent = original.id === viewer.user.id;

        return (
          <div className="flex justify-end">
            <Button
              size="sm"
              variant={isCurrent ? "default" : "outline"}
              disabled={isCurrent}
              onClick={() => switchImpersonation(original.id)}
            >
              <Typography
                text={
                  isCurrent
                    ? "pages.impersonate.current"
                    : "pages.impersonate.start"
                }
              />
            </Button>
          </div>
        );
      },
    }),
  ];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <PageHeader
        title={<Typography text="pages.impersonate.title" />}
        subtitle={<Typography text="pages.impersonate.description" />}
      />
      {people.isPending ? (
        <DataTableSkeleton />
      ) : !people.data ? (
        <LoadError onRetry={() => void people.refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={people.data}
          emptyText="pages.impersonate.empty"
        />
      )}
    </div>
  );
}
