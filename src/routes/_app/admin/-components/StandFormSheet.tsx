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
import {
  StandNameField,
  useStandNameValidators,
} from "@/routes/_app/-components/stand/StandNameField";
import { NAME_TAKEN, standSchema } from "@/server/stands/standSchema";
import type { AppRouter } from "@/server/trpc/router";
import { useToasts } from "@/store/local/toast/useToasts";

export type StandRow = inferRouterOutputs<AppRouter>["stands"]["list"][number];
type Person = inferRouterOutputs<AppRouter>["stands"]["people"][number];

/** `"new"` or the id of the stand being edited */
export type StandTarget = "new" | number;

type Props = {
  target: StandTarget | undefined;
  stands: StandRow[] | undefined;
  /** Whether the stands failed to load */
  isError: boolean;
  onRetry: () => void;
  onClose: () => void;
};

/** The sheet that creates or edits a stand. */
export function StandFormSheet(props: Props) {
  const { target, stands, isError, onRetry, onClose } = props;

  const trpc = useTRPC();
  const people = useQuery(trpc.stands.people.queryOptions());

  // Remembered, so the sheet keeps its content while it animates closed
  const [shown, setShown] = useState(target);
  if (target !== undefined && target !== shown) setShown(target);

  const stand = stands?.find((item) => item.id === shown);
  const isMissing = shown !== "new" && !stand;
  const isFailed = (isError && !stands) || (people.isError && !people.data);

  return (
    <FormSheet
      open={target !== undefined}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      title={
        shown === "new"
          ? tKey("pages.admin.form.create_title")
          : tKey("pages.admin.form.edit_title")
      }
      isLoading={!isFailed && (!stands || people.isPending)}
      error={
        isFailed ? (
          <LoadError
            onRetry={() => {
              onRetry();
              void people.refetch();
            }}
          />
        ) : (
          isMissing && (
            <Typography
              className="p-4 text-muted-foreground"
              text="pages.admin.form.not_found"
            />
          )
        )
      }
    >
      {(handlers) => (
        <StandForm stand={stand} people={people.data ?? []} {...handlers} />
      )}
    </FormSheet>
  );
}

function StandForm(
  props: FormSheetHandlers & {
    stand: StandRow | undefined;
    people: Person[];
  },
) {
  const { stand, people, onSaved, onDirtyChange } = props;

  const trpc = useTRPC();
  const refreshViewer = useRefreshViewer();
  const toasts = useToasts();

  const options = {
    onSuccess: () => {
      onSaved();
      // Owners decide who an admin can "view as"
      void refreshViewer();
    },
    onError: (error: { message: string; data?: { code?: string } | null }) =>
      toasts.queue({
        text:
          error.message === NAME_TAKEN
            ? tKey("pages.admin.form.name_taken")
            : error.data?.code === "CONFLICT"
              ? tKey("pages.admin.form.save_conflict")
              : tKey("pages.admin.form.save_error"),
      }),
  };
  const create = useMutation(trpc.stands.create.mutationOptions(options));
  const update = useMutation(trpc.stands.update.mutationOptions(options));
  const mutation = stand ? update : create;
  const nameValidators = useStandNameValidators(stand);

  // Read once, so a background refetch doesn't reset the open form
  const [defaultValues] = useState(() => ({
    name: stand?.name ?? "",
    isActive: stand?.isActive ?? false,
    ownerId: stand?.ownerId ?? "",
  }));
  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: standSchema },
    onSubmit: ({ value }) => {
      if (stand) update.mutate({ ...value, id: stand.id });
      else create.mutate(value);
    },
  });
  useOnFormDirtyChange(form, onDirtyChange);

  const ownerItems = people
    .filter((person) => !person.standId || person.standId === stand?.id)
    // Not yourself, unless you already own it
    .filter((person) => !person.isSelf || person.id === stand?.ownerId)
    .map((person) => ({
      value: person.id,
      label: `${person.name} (${person.email})`,
    }));

  return (
    <form.AppForm>
      <form.SheetForm
        footer={
          <form.SheetFormFooter
            status={mutation.status}
            onStatusReset={() => mutation.reset()}
          />
        }
      >
        <form.AppField name="name" validators={nameValidators}>
          {() => <StandNameField stand={stand} />}
        </form.AppField>
        <form.AppField name="ownerId">
          {(field) => (
            <field.ComboboxField
              label="pages.admin.form.owner"
              placeholder="pages.admin.form.owner_placeholder"
              searchPlaceholder="pages.admin.form.owner_search"
              items={ownerItems}
              clearValue=""
            />
          )}
        </form.AppField>
        <Typography
          className="-mt-4 ps-2 text-sm text-muted-foreground"
          text="pages.admin.form.owner_hint"
        />
        <form.AppField name="isActive">
          {(field) => (
            <field.SwitchField
              label="pages.admin.form.is_active"
              description="pages.admin.form.is_active_description"
            />
          )}
        </form.AppField>
      </form.SheetForm>
    </form.AppForm>
  );
}
