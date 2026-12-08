import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { z } from "zod";

import { OrderQueue } from "@/router/routes/_app/-components/queue/OrderQueue";
import { queueSearchSchema } from "@/router/routes/_app/-components/queue/queueSearch";
import type { StandRow } from "@/router/routes/_app/admin/-components/StandFormSheet";
import { StandFormSheet } from "@/router/routes/_app/admin/-components/StandFormSheet";
import { StandSelect } from "@/router/routes/_app/admin/-components/StandSelect";
import { StandsTable } from "@/router/routes/_app/admin/-components/StandsTable";
import { requirePage } from "@/router/utils/requireRole";
import { pageHead } from "@/router/utils/seo";

import { ConfirmDialog } from "@/components/custom/dialog/ConfirmDialog";
import { useConfirm } from "@/components/custom/dialog/useConfirm";
import { LoadError } from "@/components/custom/LoadError";
import { PageHeader } from "@/components/custom/PageHeader";
import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import { DataTableSkeleton } from "@/components/tanstack/table/DataTableSkeleton";
import { useTRPC } from "@/helper/trpc";
import { useRefreshViewer } from "@/helper/useRefreshViewer";
import { tKey } from "@/i18n/constants";
import { useToasts } from "@/store/local/toast/useToasts";

/** Loose, so the table's own search params pass through */
const searchSchema = queueSearchSchema.extend({
  /** The stand whose orders are shown */
  queue: z.number().int().positive().optional().catch(undefined),
  /** The stand open in the sheet */
  stand: z
    .union([z.literal("new"), z.number().int().positive()])
    .optional()
    .catch(undefined),
});

export const Route = createFileRoute("/_app/admin/")({
  validateSearch: searchSchema,
  beforeLoad: ({ context }) => requirePage(context.viewer, "/admin"),
  head: pageHead("components.nav.admin"),
  component: AdminPage,
});

function AdminPage() {
  const {
    stand: target,
    queue,
    tab = "pending",
    order,
    completed,
  } = Route.useSearch();
  const navigate = Route.useNavigate();
  const refreshViewer = useRefreshViewer();
  const trpc = useTRPC();
  const toasts = useToasts();

  const stands = useQuery(trpc.stands.list.queryOptions());
  const confirm = useConfirm<StandRow>();

  const remove = useMutation(
    trpc.stands.delete.mutationOptions({
      onSuccess: () => {
        confirm.close();
        void refreshViewer();
      },
      onError: (error) => {
        confirm.close();
        toasts.queue({
          text:
            error.data?.code === "CONFLICT"
              ? tKey("pages.admin.delete_conflict")
              : tKey("pages.admin.delete_error"),
        });
      },
    }),
  );

  // The first stand until another is picked
  const queueStand =
    stands.data?.find((stand) => stand.id === queue) ?? stands.data?.[0];
  const showQueue = (queue: number) =>
    void navigate({
      search: (previous) => ({ ...previous, queue, order: undefined }),
      resetScroll: false,
    });

  const openSheet = (stand: "new" | number | undefined) =>
    void navigate({ search: (previous) => ({ ...previous, stand }) });

  const addButton = (
    <Button onClick={() => openSheet("new")}>
      <Plus />
      <Typography text="pages.admin.add" />
    </Button>
  );

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
      <PageHeader
        title={<Typography text="pages.admin.title" />}
        subtitle={<Typography text="pages.admin.description" />}
      />
      {stands.isPending ? (
        <DataTableSkeleton />
      ) : !stands.data ? (
        <LoadError
          text="pages.admin.load_error"
          onRetry={() => void stands.refetch()}
        />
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
          onDelete={confirm.ask}
        />
      )}
      {queueStand && (
        <div className="mt-6 flex flex-col border-t pt-6">
          <OrderQueue
            key={queueStand.id}
            standId={queueStand.id}
            tab={tab}
            openOrderId={order}
            showCompleted={completed}
            standPicker={
              <StandSelect
                stands={stands.data ?? []}
                value={queueStand.id}
                onChange={showQueue}
              />
            }
          />
        </div>
      )}
      <StandFormSheet
        target={target}
        stands={stands.data}
        isError={stands.isError}
        onRetry={() => void stands.refetch()}
        onClose={() => openSheet(undefined)}
      />
      <ConfirmDialog
        {...confirm.dialogProps}
        title="pages.admin.delete"
        description="pages.admin.delete_description"
        descriptionOptions={{ name: confirm.target?.name ?? "" }}
        confirmLabel="pages.admin.delete"
        status={remove.status}
        onStatusReset={() => remove.reset()}
        onConfirm={() =>
          confirm.target && remove.mutate({ id: confirm.target.id })
        }
      />
    </div>
  );
}
