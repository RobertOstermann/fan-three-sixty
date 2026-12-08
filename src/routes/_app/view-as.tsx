import { useQuery } from "@tanstack/react-query";
import { createFileRoute, redirect } from "@tanstack/react-router";
import type { inferRouterOutputs } from "@trpc/server";

import { LoadError } from "@/components/custom/LoadError";
import { PageHeader } from "@/components/custom/PageHeader";
import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import { DataTable } from "@/components/tanstack/table/DataTable";
import { DataTableSkeleton } from "@/components/tanstack/table/DataTableSkeleton";
import { TanstackTable } from "@/helper/tanstack/tanstackTable";
import { useTRPC } from "@/helper/trpc";
import { switchView } from "@/helper/view";
import { useTranslation } from "@/i18n/hooks";
import type { AppRouter } from "@/server/trpc/router";

export const Route = createFileRoute("/_app/view-as")({
  // Open while viewing as someone, so there is always a way back
  beforeLoad: ({ context }) => {
    if (!context.viewer.canViewAs) throw redirect({ to: "/" });
  },
  component: ViewAsPage,
});

type Person = inferRouterOutputs<AppRouter>["viewAs"]["people"][number];

const columnHelper = TanstackTable.createColumnHelper<Person>();

/** Columns a phone has no room for; the name cell shows them instead */
const WIDE_ONLY = {
  className: "hidden md:table-cell",
  columnClassName: "hidden md:table-cell",
};

function ViewAsPage() {
  const { viewer } = Route.useRouteContext();
  const { t } = useTranslation();
  const trpc = useTRPC();
  const people = useQuery(trpc.viewAs.people.queryOptions());

  const columns = [
    columnHelper.accessor("name", {
      header: t("pages.view_as.name"),
      cell: ({ row: { original } }) => (
        <div className="flex flex-col">
          <span className="font-medium">{original.name}</span>
          <span className="text-xs text-muted-foreground">
            {original.email}
          </span>
          <span className="text-xs text-muted-foreground md:hidden">
            {t(`components.view_as.roles.${original.role}`)}
          </span>
        </div>
      ),
    }),
    columnHelper.accessor(
      (person) => t(`components.view_as.roles.${person.role}`),
      { id: "role", header: t("pages.view_as.role"), meta: WIDE_ONLY },
    ),
    columnHelper.accessor("standName", {
      header: t("pages.view_as.stand"),
      meta: WIDE_ONLY,
    }),
    columnHelper.display({
      id: "actions",
      header: () => (
        <span className="sr-only">{t("pages.view_as.actions")}</span>
      ),
      cell: ({ row: { original } }) => {
        const isCurrent = original.id === viewer.user.id;

        return (
          <div className="flex justify-end">
            <Button
              size="sm"
              variant={isCurrent ? "default" : "outline"}
              disabled={isCurrent}
              onClick={() => switchView(original.id)}
            >
              <Typography
                text={
                  isCurrent ? "pages.view_as.current" : "pages.view_as.view"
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
        title={<Typography text="pages.view_as.title" />}
        subtitle={<Typography text="pages.view_as.description" />}
      />
      {people.isPending ? (
        <DataTableSkeleton />
      ) : !people.data ? (
        <LoadError onRetry={() => void people.refetch()} />
      ) : (
        <DataTable
          columns={columns}
          data={people.data}
          emptyText="pages.view_as.empty"
          features={{ download: false, visibility: false }}
        />
      )}
    </div>
  );
}
