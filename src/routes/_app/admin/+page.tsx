import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { z } from "zod";

import { ConfirmDialog } from "@/components/custom/dialog/ConfirmDialog";
import { PageHeader } from "@/components/custom/PageHeader";
import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import { DataTableSkeleton } from "@/components/tanstack/table/DataTableSkeleton";
import { requirePage } from "@/helper/requireRole";
import { useTRPC } from "@/helper/trpc";
import { useRefreshViewer } from "@/helper/useRefreshViewer";
import { tKey } from "@/i18n/constants";
import type { StandRow } from "@/routes/_app/admin/-components/StandFormSheet";
import { StandFormSheet } from "@/routes/_app/admin/-components/StandFormSheet";
import { StandsTable } from "@/routes/_app/admin/-components/StandsTable";
import { useToasts } from "@/store/local/toast/useToasts";

/** Loose, so the table's own search params pass through */
const searchSchema = z.looseObject({
  /** The stand open in the sheet */
  stand: z
    .union([z.literal("new"), z.number().int().positive()])
    .optional()
    .catch(undefined),
});

export const Route = createFileRoute("/_app/admin/")({
  validateSearch: searchSchema,
  beforeLoad: ({ context }) => requirePage(context.viewer, "/admin"),
  component: AdminPage,
});

function AdminPage() {
  const { stand: target } = Route.useSearch();
  const navigate = Route.useNavigate();
  const refreshViewer = useRefreshViewer();
  const trpc = useTRPC();
  const toasts = useToasts();

  const stands = useQuery(trpc.stands.list.queryOptions());
  const [deleting, setDeleting] = useState<StandRow>();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const remove = useMutation(
    trpc.stands.delete.mutationOptions({
      onSuccess: () => {
        setIsConfirmOpen(false);
        void refreshViewer();
      },
      onError: (error) => {
        setIsConfirmOpen(false);
        toasts.queue({
          text:
            error.data?.code === "CONFLICT"
              ? tKey("pages.admin.delete_conflict")
              : tKey("pages.admin.delete_error"),
        });
      },
    }),
  );

  const openSheet = (stand: "new" | number | undefined) =>
    void navigate({ search: (previous) => ({ ...previous, stand }) });

  const addButton = (
    <Button onClick={() => openSheet("new")}>
      <Plus />
      <Typography text="pages.admin.add" />
    </Button>
  );

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <PageHeader
        title={<Typography text="pages.admin.title" />}
        subtitle={<Typography text="pages.admin.description" />}
      />
      {stands.isPending ? (
        <DataTableSkeleton />
      ) : stands.isError ? (
        <div className="flex flex-col items-center gap-4 py-8">
          <Typography text="pages.admin.load_error" />
          <Button variant="outline" onClick={() => void stands.refetch()}>
            <Typography text="pages.admin.retry" />
          </Button>
        </div>
      ) : stands.data.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-dashed p-8 text-center">
          <Typography
            className="text-muted-foreground"
            text="pages.admin.empty"
          />
          {addButton}
        </div>
      ) : (
        <StandsTable
          stands={stands.data}
          toolbar={addButton}
          onEdit={(stand) => openSheet(stand.id)}
          onDelete={(stand) => {
            setDeleting(stand);
            setIsConfirmOpen(true);
          }}
        />
      )}
      <StandFormSheet
        target={target}
        stands={stands.data}
        onClose={() => openSheet(undefined)}
      />
      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title="pages.admin.delete"
        description="pages.admin.delete_description"
        descriptionOptions={{ name: deleting?.name ?? "" }}
        confirmLabel="pages.admin.delete"
        status={remove.status}
        onStatusReset={() => remove.reset()}
        onConfirm={() => deleting && remove.mutate({ id: deleting.id })}
      />
    </div>
  );
}
