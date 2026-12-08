import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { Pencil } from "lucide-react";

import { ConfirmDialog } from "@/components/custom/dialog/ConfirmDialog";
import { FormSheet } from "@/components/custom/dialog/FormSheet";
import { NotFound } from "@/components/custom/NotFound";
import { PageHeader } from "@/components/custom/PageHeader";
import { SearchTabs } from "@/components/custom/SearchTabs";
import { Typography } from "@/components/custom/Typography";
import { Badge } from "@/components/shadcn/ui/badge";
import { Button } from "@/components/shadcn/ui/button";
import { DataTableSkeleton } from "@/components/tanstack/table/DataTableSkeleton";
import { useTRPC } from "@/helper/trpc";
import { tKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";
import type { StandSearch } from "@/routes/_app/-components/stand/standSearch";
import { STAND_TABS } from "@/routes/_app/-components/stand/standSearch";
import {
  AddStaffForm,
  MenuItemForm,
  StandDetailsForm,
} from "@/routes/_app/-components/stand/StandSheets";
import {
  MenuTable,
  StaffTable,
} from "@/routes/_app/-components/stand/StandTables";
import { useToasts } from "@/store/local/toast/useToasts";

type Removal =
  | { kind: "item"; itemId: number; name: string }
  | { kind: "staff"; userId: string; name: string };

type Props = {
  standId: number;
  search: StandSearch;
  /** Shown above the title, such as a way back for admins */
  breadcrumb?: React.ReactNode;
  /** Extra buttons beside the title */
  actions?: React.ReactNode;
  /** Names the owner under the title, for admins */
  showOwner?: boolean;
};

/** A stand's details, menu, and staff, for its owner or an admin. */
export function StandManager(props: Props) {
  const { standId, search, breadcrumb, actions, showOwner } = props;
  const { tab = "menu", open } = search;

  const { t } = useTranslation();
  const trpc = useTRPC();
  const navigate = useNavigate();
  const toasts = useToasts();
  const stand = useQuery(trpc.stand.get.queryOptions({ standId }));

  // Remembered, so the sheet keeps its content while it animates closed
  const [shown, setShown] = useState(open);
  if (open !== undefined && open !== shown) setShown(open);

  const setOpen = (next: StandSearch["open"]) =>
    void navigate({
      to: ".",
      search: (previous: object) => ({ ...previous, open: next }),
    });

  const [removal, setRemoval] = useState<Removal>();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const confirm = (next: Removal) => {
    setRemoval(next);
    setIsConfirmOpen(true);
  };
  const removalOptions = {
    onSuccess: () => setIsConfirmOpen(false),
    onError: () => {
      setIsConfirmOpen(false);
      toasts.queue({
        text:
          removal?.kind === "staff"
            ? tKey("pages.manage.staff.error")
            : tKey("pages.manage.menu.error"),
      });
    },
  };
  const deleteItem = useMutation(
    trpc.stand.deleteItem.mutationOptions(removalOptions),
  );
  const removeStaff = useMutation(
    trpc.stand.removeStaff.mutationOptions(removalOptions),
  );
  const addSampleMenu = useMutation(
    trpc.stand.addSampleMenu.mutationOptions({
      onError: () => toasts.queue({ text: tKey("pages.manage.menu.error") }),
    }),
  );
  const removing = removal?.kind === "staff" ? removeStaff : deleteItem;

  if (stand.isPending) return <DataTableSkeleton />;
  // A stand that was deleted, or never existed
  if (stand.error?.data?.code === "NOT_FOUND") return <NotFound />;
  if (stand.isError) {
    return (
      <div className="flex flex-col items-center gap-4 py-8">
        {breadcrumb}
        <Typography text="pages.manage.load_error" />
        <Button variant="outline" onClick={() => void stand.refetch()}>
          <Typography text="pages.manage.retry" />
        </Button>
      </div>
    );
  }

  const { data } = stand;
  const item = data.items.find((row) => row.id === shown);
  const isStaffSheet = shown === "new" && tab === "staff";

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <PageHeader
        breadcrumb={breadcrumb}
        title={data.name}
        subtitle={
          showOwner &&
          (data.owner
            ? t("pages.manage.owner", data.owner)
            : t("pages.manage.no_owner"))
        }
        actions={
          <div className="flex flex-wrap items-center gap-4">
            <Badge variant={data.isActive ? "default" : "secondary"}>
              <Typography
                text={
                  data.isActive
                    ? "pages.manage.active"
                    : "pages.manage.inactive"
                }
              />
            </Badge>
            {actions}
            <Button variant="outline" onClick={() => setOpen("details")}>
              <Pencil />
              <Typography text="pages.manage.edit" />
            </Button>
          </div>
        }
      />
      <SearchTabs
        tabs={STAND_TABS}
        current={tab}
        label="pages.manage.tabs.label"
        labels={{
          menu: tKey("pages.manage.tabs.menu"),
          staff: tKey("pages.manage.tabs.staff"),
        }}
      />
      {tab === "menu" ? (
        <MenuTable
          items={data.items}
          onAdd={() => setOpen("new")}
          onAddSample={() => addSampleMenu.mutate({ standId })}
          isAddingSample={addSampleMenu.isPending}
          onEdit={(row) => setOpen(row.id)}
          onRemove={(row) =>
            confirm({ kind: "item", itemId: row.id, name: row.name })
          }
        />
      ) : (
        <StaffTable
          staff={data.staff}
          onAdd={() => setOpen("new")}
          onRemove={(person) =>
            confirm({
              kind: "staff",
              userId: person.userId,
              name: person.name,
            })
          }
        />
      )}
      <FormSheet
        open={open !== undefined}
        onOpenChange={(isOpen) => {
          if (!isOpen) setOpen(undefined);
        }}
        title={
          shown === "details"
            ? tKey("pages.manage.details.title")
            : isStaffSheet
              ? tKey("pages.manage.staff.add")
              : shown === "new"
                ? tKey("pages.manage.menu.add")
                : tKey("pages.manage.menu.edit")
        }
        error={
          typeof shown === "number" &&
          !item && (
            <Typography
              className="p-4 text-muted-foreground"
              text="pages.manage.menu.not_found"
            />
          )
        }
      >
        {(handlers) =>
          shown === "details" ? (
            <StandDetailsForm stand={data} {...handlers} />
          ) : isStaffSheet ? (
            <AddStaffForm standId={standId} {...handlers} />
          ) : (
            <MenuItemForm standId={standId} item={item} {...handlers} />
          )
        }
      </FormSheet>
      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title={
          removal?.kind === "staff"
            ? "pages.manage.staff.remove"
            : "pages.manage.menu.remove"
        }
        description={
          removal?.kind === "staff"
            ? "pages.manage.staff.remove_description"
            : "pages.manage.menu.remove_description"
        }
        descriptionOptions={{ name: removal?.name ?? "" }}
        confirmLabel={
          removal?.kind === "staff"
            ? "pages.manage.staff.remove"
            : "pages.manage.menu.remove"
        }
        status={removing.status}
        onStatusReset={() => removing.reset()}
        onConfirm={() => {
          if (removal?.kind === "item") {
            deleteItem.mutate({ standId, itemId: removal.itemId });
          }
          if (removal?.kind === "staff") {
            removeStaff.mutate({ standId, userId: removal.userId });
          }
        }}
      />
    </div>
  );
}
