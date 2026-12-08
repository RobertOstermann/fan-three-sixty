import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { ConfirmDialog } from "@/components/custom/dialog/ConfirmDialog";
import { LoadError } from "@/components/custom/LoadError";
import { PageHeader } from "@/components/custom/PageHeader";
import { Typography } from "@/components/custom/Typography";
import { DataTableSkeleton } from "@/components/tanstack/table/DataTableSkeleton";
import { requirePage } from "@/helper/requireRole";
import { useTRPC } from "@/helper/trpc";
import { useRefreshViewer } from "@/helper/useRefreshViewer";
import { tKey } from "@/i18n/constants";
import type { UserRow } from "@/routes/_app/admin/-components/UserRoleSheet";
import { UserRoleSheet } from "@/routes/_app/admin/-components/UserRoleSheet";
import { UsersTable } from "@/routes/_app/admin/-components/UsersTable";
import { useToasts } from "@/store/local/toast/useToasts";

/** Loose, so the table's own search params pass through */
const searchSchema = z.looseObject({
  /** The id of the user open in the sheet */
  user: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/_app/admin/users")({
  validateSearch: searchSchema,
  beforeLoad: ({ context }) => requirePage(context.viewer, "/admin/users"),
  component: UsersPage,
});

function UsersPage() {
  const { user: userId } = Route.useSearch();
  const navigate = Route.useNavigate();
  const refreshViewer = useRefreshViewer();
  const trpc = useTRPC();
  const toasts = useToasts();

  const users = useQuery(trpc.users.list.queryOptions());
  const [deleting, setDeleting] = useState<UserRow>();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  const remove = useMutation(
    trpc.users.delete.mutationOptions({
      onSuccess: () => {
        setIsConfirmOpen(false);
        void refreshViewer();
      },
      onError: () => {
        setIsConfirmOpen(false);
        toasts.queue({ text: tKey("pages.users.delete_error") });
      },
    }),
  );

  const openSheet = (user: string | undefined) =>
    void navigate({ search: (previous) => ({ ...previous, user }) });

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4">
      <PageHeader
        title={<Typography text="pages.users.title" />}
        subtitle={<Typography text="pages.users.description" />}
      />
      {users.isPending ? (
        <DataTableSkeleton />
      ) : !users.data ? (
        <LoadError
          text="pages.users.load_error"
          onRetry={() => void users.refetch()}
        />
      ) : (
        <UsersTable
          users={users.data}
          onEdit={(user) => openSheet(user.id)}
          onDelete={(user) => {
            setDeleting(user);
            setIsConfirmOpen(true);
          }}
        />
      )}
      <UserRoleSheet
        userId={userId}
        users={users.data}
        isError={users.isError}
        onRetry={() => void users.refetch()}
        onClose={() => openSheet(undefined)}
      />
      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        title="pages.users.delete"
        description="pages.users.delete_description"
        descriptionOptions={{ name: deleting?.name ?? "" }}
        confirmLabel="pages.users.delete"
        status={remove.status}
        onStatusReset={() => remove.reset()}
        onConfirm={() => deleting && remove.mutate({ id: deleting.id })}
      />
    </div>
  );
}
