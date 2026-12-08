import { createFileRoute, redirect } from "@tanstack/react-router";

import { PageHeader } from "@/components/custom/PageHeader";
import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import { DataTable } from "@/components/tanstack/table/DataTable";
import { TanstackTable } from "@/helper/tanstack/tanstackTable";
import { switchView } from "@/helper/view";
import { useTranslation } from "@/i18n/hooks";
import type { Viewer } from "@/routes/_app/+layout";
import { viewKey } from "@/server/access/roles";

export const Route = createFileRoute("/_app/view-as")({
  // Open from any view, so there is always a way back
  beforeLoad: ({ context }) => {
    if (context.viewer.options.length < 2) throw redirect({ to: "/" });
  },
  component: ViewAsPage,
});

type Option = Viewer["options"][number];

const columnHelper = TanstackTable.createColumnHelper<Option>();

function ViewAsPage() {
  const { viewer } = Route.useRouteContext();
  const { view, options } = viewer;
  const { t } = useTranslation();

  const isAdmin = options[0]?.role === "admin";
  // An admin picks a stand from the table; others have only a few choices
  const roles = isAdmin
    ? options.filter((option) => !("standId" in option))
    : options;
  const stands = isAdmin
    ? options.filter((option) => option.role === "owner")
    : [];

  const roleButton = (option: Option) => {
    const isCurrent = viewKey(option) === viewKey(view);
    const role = t(`components.view_as.roles.${option.role}`);

    return (
      <Button
        key={viewKey(option)}
        size="sm"
        variant={isCurrent ? "default" : "outline"}
        disabled={isCurrent}
        onClick={() =>
          // The first option is the person's own role
          switchView(
            viewKey(option) === viewKey(options[0]!)
              ? undefined
              : viewKey(option),
          )
        }
      >
        {isCurrent ? `${role} (${t("pages.view_as.current")})` : role}
      </Button>
    );
  };

  const columns = [
    columnHelper.accessor((option) => option.standName ?? "", {
      id: "stand",
      header: t("pages.view_as.stand"),
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.original.standName}</span>
          <span className="text-xs text-muted-foreground md:hidden">
            {row.original.ownerName}
          </span>
        </div>
      ),
    }),
    columnHelper.accessor((option) => option.ownerName ?? "", {
      id: "owner",
      header: t("pages.view_as.owner"),
      meta: {
        className: "hidden md:table-cell",
        columnClassName: "hidden md:table-cell",
      },
    }),
    columnHelper.display({
      id: "actions",
      header: () => (
        <span className="sr-only">{t("pages.view_as.actions")}</span>
      ),
      cell: ({ row: { original } }) => (
        // Stacked on a phone, where there is no room side by side
        <div className="flex flex-col items-end gap-2 sm:flex-row sm:justify-end">
          {options
            .filter(
              (option) =>
                "standId" in option &&
                "standId" in original &&
                option.standId === original.standId,
            )
            .map(roleButton)}
        </div>
      ),
    }),
  ];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <PageHeader
        title={<Typography text="pages.view_as.title" />}
        subtitle={<Typography text="pages.view_as.description" />}
      />
      <div className="flex flex-wrap gap-2">{roles.map(roleButton)}</div>
      {isAdmin &&
        (stands.length ? (
          <DataTable
            columns={columns}
            data={stands}
            features={{ download: false, visibility: false }}
          />
        ) : (
          <Typography text="pages.view_as.no_owners" />
        ))}
    </div>
  );
}
