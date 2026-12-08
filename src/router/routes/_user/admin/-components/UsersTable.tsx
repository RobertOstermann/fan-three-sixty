import { Pencil, Trash2 } from "lucide-react";

import type { UserRow } from "@/router/routes/_user/admin/-components/UserRoleSheet";

import { IconButton } from "@/components/custom/button/IconButton";
import { Typography } from "@/components/custom/Typography";
import { Badge } from "@/components/shadcn/ui/badge";
import { DataTable } from "@/components/tanstack/table/DataTable";
import { ACTIONS_META, TanstackTable } from "@/helper/tanstack/tanstackTable";
import { useTranslation } from "@/i18n/hooks";

type Props = {
  users: UserRow[];
  onEdit: (user: UserRow) => void;
  onDelete: (user: UserRow) => void;
};

const columnHelper = TanstackTable.createColumnHelper<UserRow>();

export function UsersTable(props: Props) {
  const { users, onEdit, onDelete } = props;

  const { t } = useTranslation();

  const roles = (user: UserRow) => {
    const list = [];
    if (user.isAdmin) list.push(t("pages.users.admin"));
    if (user.standRole !== "none") {
      list.push(t(`pages.users.${user.standRole}`, { stand: user.standName }));
    }

    return list.length ? list : [t("pages.users.customer")];
  };

  const columns = [
    columnHelper.accessor("name", {
      meta: { title: "pages.users.columns.name" },
      cell: ({ row }) => (
        <div className="flex flex-col">
          <span className="font-medium">
            {row.original.name}
            {row.original.isSelf && (
              <Badge variant="outline" className="ms-2">
                <Typography text="pages.users.you" />
              </Badge>
            )}
          </span>
          <span className="text-xs break-all text-muted-foreground">
            {row.original.email}
          </span>
        </div>
      ),
    }),
    // Searched, and shown under the name
    columnHelper.accessor("email", {
      id: "email",
      meta: { title: "pages.users.columns.email", hide: true, search: true },
    }),
    columnHelper.accessor((user) => roles(user).join(", "), {
      id: "role",
      meta: { title: "pages.users.columns.role" },
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1">
          {roles(row.original).map((role) => (
            <Badge
              key={role}
              variant="secondary"
              className="h-auto whitespace-normal"
            >
              {role}
            </Badge>
          ))}
        </div>
      ),
    }),
    columnHelper.display({
      id: "actions",
      meta: { ...ACTIONS_META, title: "pages.users.columns.actions" },
      cell: ({ row }) => (
        // Stacked on a phone, where there is no room side by side
        <div className="flex flex-col items-end sm:flex-row sm:justify-end">
          <IconButton
            icon={Pencil}
            label="pages.users.edit"
            disabled={row.original.isSelf}
            onClick={() => onEdit(row.original)}
          />
          <IconButton
            icon={Trash2}
            label="pages.users.delete"
            disabled={row.original.isSelf}
            onClick={() => onDelete(row.original)}
          />
        </div>
      ),
    }),
  ];

  return <DataTable columns={columns} data={users} />;
}
