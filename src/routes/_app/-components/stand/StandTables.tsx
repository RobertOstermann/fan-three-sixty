import { ListPlus, Pencil, Plus, Trash2 } from "lucide-react";

import { IconButton } from "@/components/custom/button/IconButton";
import { FoodImage } from "@/components/custom/FoodImage";
import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import { DataTable } from "@/components/tanstack/table/DataTable";
import { TanstackTable } from "@/helper/tanstack/tanstackTable";
import { Utilities } from "@/helper/utilities";
import { useTranslation } from "@/i18n/hooks";
import type {
  MenuItem,
  Stand,
} from "@/routes/_app/-components/stand/StandSheets";

type Staff = Stand["staff"][number];

const itemColumns = TanstackTable.createColumnHelper<MenuItem>();
const staffColumns = TanstackTable.createColumnHelper<Staff>();

/** No start padding, so the tables fit a phone */
const ACTIONS_META = { className: "ps-0", columnClassName: "ps-0" };

export function MenuTable(props: {
  items: MenuItem[];
  onAdd: () => void;
  onEdit: (item: MenuItem) => void;
  onRemove: (item: MenuItem) => void;
  onAddSample: () => void;
  isAddingSample: boolean;
}) {
  const { items, onAdd, onEdit, onRemove, onAddSample, isAddingSample } = props;

  const { t } = useTranslation();

  const columns = [
    itemColumns.accessor("name", {
      header: t("pages.manage.menu.name"),
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <FoodImage image={row.original.image} />
          <span className="font-medium">{row.original.name}</span>
        </div>
      ),
    }),
    itemColumns.accessor("priceCents", {
      header: t("pages.manage.menu.price"),
      cell: ({ getValue }) =>
        Utilities.formatNumber(getValue() / 100, "en-US", {
          style: "currency",
          currency: "USD",
        }),
    }),
    itemColumns.display({
      id: "actions",
      meta: ACTIONS_META,
      header: () => (
        <span className="sr-only">{t("pages.manage.menu.actions")}</span>
      ),
      cell: ({ row }) => (
        <div className="flex justify-end">
          <IconButton
            icon={Pencil}
            label="pages.manage.menu.edit"
            onClick={() => onEdit(row.original)}
          />
          <IconButton
            icon={Trash2}
            label="pages.manage.menu.remove"
            onClick={() => onRemove(row.original)}
          />
        </div>
      ),
    }),
  ];

  return (
    <DataTable
      columns={columns}
      data={items}
      emptyText="pages.manage.menu.empty"
      toolbar={
        <>
          {items.length === 0 && (
            <Button
              variant="outline"
              disabled={isAddingSample}
              onClick={onAddSample}
            >
              <ListPlus />
              <Typography text="pages.manage.menu.add_sample" />
            </Button>
          )}
          <Button onClick={onAdd}>
            <Plus />
            <Typography text="pages.manage.menu.add" />
          </Button>
        </>
      }
      features={{ download: false, visibility: false }}
    />
  );
}

export function StaffTable(props: {
  staff: Staff[];
  onAdd: () => void;
  onRemove: (person: Staff) => void;
}) {
  const { staff, onAdd, onRemove } = props;

  const { t } = useTranslation();

  const columns = [
    staffColumns.accessor("name", {
      header: t("pages.manage.staff.name"),
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium">{row.original.name}</span>
          <span className="text-xs break-all text-muted-foreground">
            {row.original.email}
          </span>
        </div>
      ),
    }),
    // Searched, and shown under the name
    staffColumns.accessor("email", {
      id: "email",
      header: t("pages.manage.staff.email"),
      meta: { hide: true, search: true },
    }),
    staffColumns.display({
      id: "actions",
      meta: ACTIONS_META,
      header: () => (
        <span className="sr-only">{t("pages.manage.staff.actions")}</span>
      ),
      cell: ({ row }) => (
        <div className="flex justify-end">
          <IconButton
            icon={Trash2}
            label="pages.manage.staff.remove"
            onClick={() => onRemove(row.original)}
          />
        </div>
      ),
    }),
  ];

  return (
    <DataTable
      columns={columns}
      data={staff}
      emptyText="pages.manage.staff.empty"
      toolbar={
        <Button onClick={onAdd}>
          <Plus />
          <Typography text="pages.manage.staff.add" />
        </Button>
      }
      features={{ download: false, visibility: false }}
    />
  );
}
