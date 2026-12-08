import { Link } from "@tanstack/react-router";
import { Pencil, Trash2 } from "lucide-react";

import type { StandRow } from "@/router/routes/_app/admin/-components/StandFormSheet";

import { IconButton } from "@/components/custom/button/IconButton";
import { Badge } from "@/components/shadcn/ui/badge";
import { DataTable } from "@/components/tanstack/table/DataTable";
import {
  ACTIONS_META,
  TanstackTable,
  WIDE_ONLY_META,
} from "@/helper/tanstack/tanstackTable";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

type Props = {
  stands: StandRow[];
  toolbar: React.ReactNode;
  onEdit: (stand: StandRow) => void;
  onDelete: (stand: StandRow) => void;
};

const columnHelper = TanstackTable.createColumnHelper<StandRow>();

const STATUS_OPTIONS = [
  { value: "active", label: "pages.admin.active" },
  { value: "inactive", label: "pages.admin.inactive" },
] satisfies { value: string; label: TranslationKey }[];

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
            {row.original.ownerName || noOwner}
          </span>
        </div>
      ),
    }),
    columnHelper.accessor("ownerName", {
      header: t("pages.admin.columns.owner"),
      // The name cell shows it on a phone
      meta: WIDE_ONLY_META,
      cell: ({ getValue }) =>
        getValue() || <span className="text-muted-foreground">{noOwner}</span>,
    }),
    columnHelper.accessor((stand) => (stand.isActive ? "active" : "inactive"), {
      id: "status",
      header: t("pages.admin.columns.status"),
      filterFn: "equals",
      meta: {
        filter: {
          variant: "select",
          placeholder: "pages.admin.columns.status",
          options: STATUS_OPTIONS,
        },
      },
      cell: ({ getValue }) => (
        <Badge variant={getValue() === "active" ? "default" : "secondary"}>
          {t(`pages.admin.${getValue()}`)}
        </Badge>
      ),
    }),
    columnHelper.display({
      id: "actions",
      meta: ACTIONS_META,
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

  return <DataTable columns={columns} data={stands} toolbar={toolbar} />;
}
