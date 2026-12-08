import { Link } from "@tanstack/react-router";
import { Pencil, Trash2 } from "lucide-react";

import type { StandRow } from "@/components/admin/StandFormSheet";
import { IconButton } from "@/components/custom/button/IconButton";
import { Badge } from "@/components/shadcn/ui/badge";
import { DataTable } from "@/components/tanstack/table/DataTable";
import { TanstackTable } from "@/helper/tanstack/tanstackTable";
import { useTranslation } from "@/i18n/hooks";

type Props = {
  stands: StandRow[];
  toolbar: React.ReactNode;
  onEdit: (stand: StandRow) => void;
  onDelete: (stand: StandRow) => void;
};

const columnHelper = TanstackTable.createColumnHelper<StandRow>();

/** Columns a phone has no room for; the name cell shows them instead */
const WIDE_ONLY = {
  className: "hidden md:table-cell",
  columnClassName: "hidden md:table-cell",
};

export function StandsTable(props: Props) {
  const { stands, toolbar, onEdit, onDelete } = props;

  const { t } = useTranslation();
  const noOwner = t("pages.admin.no_owner");

  const columns = [
    columnHelper.accessor("name", {
      header: t("pages.admin.columns.name"),
      cell: ({ row }) => (
        <div className="flex flex-col">
          <Link
            to="/admin/$standId"
            params={{ standId: row.original.id }}
            className="font-medium underline underline-offset-4"
          >
            {row.original.name}
          </Link>
          <span className="text-xs text-muted-foreground md:hidden">
            {row.original.location} · {row.original.ownerName || noOwner}
          </span>
        </div>
      ),
    }),
    columnHelper.accessor("location", {
      header: t("pages.admin.columns.location"),
      meta: WIDE_ONLY,
    }),
    columnHelper.accessor("ownerName", {
      header: t("pages.admin.columns.owner"),
      meta: WIDE_ONLY,
      cell: ({ getValue }) =>
        getValue() || <span className="text-muted-foreground">{noOwner}</span>,
    }),
    columnHelper.accessor(
      (stand) =>
        stand.isActive ? t("pages.admin.active") : t("pages.admin.inactive"),
      {
        id: "status",
        header: t("pages.admin.columns.status"),
        cell: ({ row, getValue }) => (
          <Badge variant={row.original.isActive ? "default" : "secondary"}>
            {getValue()}
          </Badge>
        ),
      },
    ),
    columnHelper.display({
      id: "actions",
      // No start padding, so the table fits a phone
      meta: { className: "ps-0", columnClassName: "ps-0" },
      header: () => (
        <span className="sr-only">{t("pages.admin.columns.actions")}</span>
      ),
      cell: ({ row }) => (
        <div className="flex justify-end">
          <IconButton
            icon={Pencil}
            label="pages.admin.edit"
            onClick={() => onEdit(row.original)}
          />
          <IconButton
            icon={Trash2}
            label="pages.admin.delete"
            onClick={() => onDelete(row.original)}
          />
        </div>
      ),
    }),
  ];

  return (
    <DataTable
      columns={columns}
      data={stands}
      toolbar={toolbar}
      features={{ download: false, visibility: false }}
    />
  );
}
