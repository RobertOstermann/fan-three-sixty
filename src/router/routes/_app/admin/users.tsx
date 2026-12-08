import { useMutation, useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import type { UserRow } from "@/router/routes/_app/admin/-components/UserRoleSheet";
import { UserRoleSheet } from "@/router/routes/_app/admin/-components/UserRoleSheet";
import { UsersTable } from "@/router/routes/_app/admin/-components/UsersTable";
import { requirePage } from "@/router/utils/requireRole";
import { pageHead } from "@/router/utils/seo";

import { ConfirmDialog } from "@/components/custom/dialog/ConfirmDialog";
import { useConfirm } from "@/components/custom/dialog/useConfirm";
import { LoadError } from "@/components/custom/LoadError";
import { PageHeader } from "@/components/custom/PageHeader";
import { Typography } from "@/components/custom/Typography";
import { DataTableSkeleton } from "@/components/tanstack/table/DataTableSkeleton";
import { useTRPC } from "@/helper/trpc";
import { useRefreshViewer } from "@/helper/useRefreshViewer";
import { tKey } from "@/i18n/constants";
import { useToasts } from "@/store/local/toast/useToasts";

/** Loose, so the table's own search params pass through */
const searchSchema = z.looseObject({
  /** The id of the user open in the sheet */
  user: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/_app/admin/users")({
  validateSearch: searchSchema,
  beforeLoad: ({ context }) => requirePage(context.viewer, "/admin/users"),
  head: pageHead("components.nav.users"),
  component: UsersPage,
});

function UsersPage() {
  const { user: userId } = Route.useSearch();
  const navigate = Route.useNavigate();
  const refreshViewer = useRefreshViewer();
  const trpc = useTRPC();
  const toasts = useToasts();

  const users = useQuery(trpc.users.list.queryOptions());
  const confirm = useConfirm<UserRow>();

  const remove = useMutation(
    trpc.users.delete.mutationOptions({
      onSuccess: () => {
        confirm.close();
        void refreshViewer();
      },
      onError: () => {
        confirm.close();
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
          onDelete={confirm.ask}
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
        {...confirm.dialogProps}
        title="pages.users.delete"
        description="pages.users.delete_description"
        descriptionOptions={{ name: confirm.target?.name ?? "" }}
        confirmLabel="pages.users.delete"
        status={remove.status}
        onStatusReset={() => remove.reset()}
        onConfirm={() =>
          confirm.target && remove.mutate({ id: confirm.target.id })
        }
      />
    </div>
  );
}
