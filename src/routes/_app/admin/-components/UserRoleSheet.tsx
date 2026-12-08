import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { inferRouterOutputs } from "@trpc/server";

import type { FormSheetHandlers } from "@/components/custom/dialog/FormSheet";
import { FormSheet } from "@/components/custom/dialog/FormSheet";
import { LoadError } from "@/components/custom/LoadError";
import { Typography } from "@/components/custom/Typography";
import { useOnFormDirtyChange } from "@/components/tanstack/form/utilities/useOnFormDirtyChange";
import { useAppForm } from "@/helper/tanstack/tanstackFormHook";
import { useTRPC } from "@/helper/trpc";
import { useRefreshViewer } from "@/helper/useRefreshViewer";
import { tKey } from "@/i18n/constants";
import type { AppRouter } from "@/server/trpc/router";
import { STAND_ROLES, userRoleSchema } from "@/server/users/userSchema";
import { useToasts } from "@/store/local/toast/useToasts";

export type UserRow = inferRouterOutputs<AppRouter>["users"]["list"][number];
type Stand = inferRouterOutputs<AppRouter>["stands"]["list"][number];

type Props = {
  userId: string | undefined;
  users: UserRow[] | undefined;
  /** Whether the users failed to load */
  isError: boolean;
  onRetry: () => void;
  onClose: () => void;
};

/** The sheet that changes a person's roles. */
export function UserRoleSheet(props: Props) {
  const { userId, users, isError, onRetry, onClose } = props;

  const trpc = useTRPC();
  const stands = useQuery(trpc.stands.list.queryOptions());

  // Remembered, so the sheet keeps its content while it animates closed
  const [shown, setShown] = useState(userId);
  if (userId !== undefined && userId !== shown) setShown(userId);

  const found = users?.find((row) => row.id === shown);
  // Admins cannot change themselves, even from a typed URL
  const user = found?.isSelf ? undefined : found;
  const isFailed = (isError && !users) || (stands.isError && !stands.data);

  return (
    <FormSheet
      open={userId !== undefined}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title="pages.users.form.title"
      description={user && `${user.name} (${user.email})`}
      isLoading={!isFailed && (!users || stands.isPending)}
      error={
        isFailed ? (
          <LoadError
            onRetry={() => {
              onRetry();
              void stands.refetch();
            }}
          />
        ) : (
          !user && (
            <Typography
              className="p-4 text-muted-foreground"
              text={
                found?.isSelf
                  ? "pages.users.form.self"
                  : "pages.users.form.not_found"
              }
            />
          )
        )
      }
    >
      {(handlers) =>
        user && (
          <UserRoleForm user={user} stands={stands.data ?? []} {...handlers} />
        )
      }
    </FormSheet>
  );
}

function UserRoleForm(
  props: FormSheetHandlers & { user: UserRow; stands: Stand[] },
) {
  const { user, stands, onSaved, onDirtyChange } = props;

  const trpc = useTRPC();
  const refreshViewer = useRefreshViewer();
  const toasts = useToasts();
  const save = useMutation(
    trpc.users.setRole.mutationOptions({
      onSuccess: () => {
        onSaved();
        // This may change the admin's own "View as" options
        void refreshViewer();
      },
      onError: () => toasts.queue({ text: tKey("pages.users.form.error") }),
    }),
  );

  // Read once, so a background refetch doesn't reset the open form
  const [defaultValues] = useState(() => ({
    isAdmin: user.isAdmin,
    standRole: user.standRole as (typeof STAND_ROLES)[number],
    standId: user.standId,
  }));
  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: userRoleSchema },
    onSubmit: ({ value }) => save.mutate({ ...value, id: user.id }),
  });
  useOnFormDirtyChange(form, onDirtyChange);

  return (
    <form.AppForm>
      <form.SheetForm
        footer={
          <form.SheetFormFooter
            status={save.status}
            onStatusReset={() => save.reset()}
          />
        }
      >
        <form.AppField name="isAdmin">
          {(field) => (
            <field.SwitchField
              label="pages.users.form.is_admin"
              description="pages.users.form.is_admin_description"
            />
          )}
        </form.AppField>
        <form.AppField name="standRole">
          {(field) => (
            <field.SelectField
              label="pages.users.form.stand_role"
              placeholder="pages.users.form.stand_role_placeholder"
              items={STAND_ROLES.map((role) => ({
                value: role,
                text: tKey(`pages.users.form.roles.${role}`),
              }))}
            />
          )}
        </form.AppField>
        <form.Subscribe selector={(state) => state.values.standRole}>
          {(standRole) =>
            standRole !== "none" && (
              <>
                <form.AppField name="standId">
                  {(field) => (
                    <field.SelectField
                      label="pages.users.form.stand"
                      placeholder="pages.users.form.stand_placeholder"
                      items={stands.map((stand) => ({
                        value: stand.id,
                        label: stand.name,
                      }))}
                      required
                    />
                  )}
                </form.AppField>
                {standRole === "owner" && (
                  <Typography
                    className="-mt-4 ps-2 text-sm text-muted-foreground"
                    text="pages.users.form.owner_hint"
                  />
                )}
              </>
            )
          }
        </form.Subscribe>
      </form.SheetForm>
    </form.AppForm>
  );
}
