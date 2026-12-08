import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import type { inferRouterOutputs } from "@trpc/server";

import type { FormSheetHandlers } from "@/components/custom/dialog/FormSheet";
import { Typography } from "@/components/custom/Typography";
import { useOnFormDirtyChange } from "@/components/tanstack/form/utilities/useOnFormDirtyChange";
import { useAppForm } from "@/helper/tanstack/tanstackFormHook";
import { useTRPC } from "@/helper/trpc";
import { useRefreshViewer } from "@/helper/useRefreshViewer";
import { tKey } from "@/i18n/constants";
import { FoodImagePicker } from "@/routes/_app/-components/stand/FoodImagePicker";
import {
  StandNameField,
  useStandNameValidators,
} from "@/routes/_app/-components/stand/StandNameField";
import type { FoodImage } from "@/server/stands/foodImages";
import {
  menuItemSchema,
  NAME_TAKEN,
  staffSchema,
  standDetailsSchema,
} from "@/server/stands/standSchema";
import type { AppRouter } from "@/server/trpc/router";
import { useToasts } from "@/store/local/toast/useToasts";

export type Stand = inferRouterOutputs<AppRouter>["stand"]["get"];
export type MenuItem = Stand["items"][number];

export function StandDetailsForm(props: FormSheetHandlers & { stand: Stand }) {
  const { stand, onSaved, onDirtyChange } = props;

  const trpc = useTRPC();
  const refreshViewer = useRefreshViewer();
  const toasts = useToasts();
  const update = useMutation(
    trpc.stand.update.mutationOptions({
      onSuccess: () => {
        onSaved();
        // The sidebar's "View as" shows stand names
        void refreshViewer();
      },
      onError: (error) =>
        toasts.queue({
          text:
            error.message === NAME_TAKEN
              ? tKey("pages.admin.form.name_taken")
              : tKey("pages.manage.details.error"),
        }),
    }),
  );

  const nameValidators = useStandNameValidators(stand);

  // Read once, so a background refetch doesn't reset the open form
  const [defaultValues] = useState(() => ({
    name: stand.name,
    isActive: stand.isActive,
  }));
  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: standDetailsSchema },
    onSubmit: ({ value }) => update.mutate({ ...value, standId: stand.id }),
  });
  useOnFormDirtyChange(form, onDirtyChange);

  return (
    <form.AppForm>
      <form.SheetForm
        footer={
          <form.SheetFormFooter
            status={update.status}
            onStatusReset={() => update.reset()}
          />
        }
      >
        <form.AppField name="name" validators={nameValidators}>
          {() => <StandNameField stand={stand} />}
        </form.AppField>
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

export function MenuItemForm(
  props: FormSheetHandlers & { standId: number; item: MenuItem | undefined },
) {
  const { standId, item, onSaved, onDirtyChange } = props;

  const trpc = useTRPC();
  const toasts = useToasts();
  const save = useMutation(
    trpc.stand.saveItem.mutationOptions({
      onSuccess: () => onSaved(),
      onError: () => toasts.queue({ text: tKey("pages.manage.menu.error") }),
    }),
  );

  const [defaultValues] = useState(() => ({
    name: item?.name ?? "",
    image: item?.image ?? ("popcorn" as FoodImage),
    // `""` while empty, which the schema rejects as missing
    price: (item ? item.priceCents / 100 : "") as number,
  }));
  const form = useAppForm({
    defaultValues,
    validators: { onSubmit: menuItemSchema },
    onSubmit: ({ value }) =>
      save.mutate({ ...value, standId, itemId: item?.id }),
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
        <form.AppField name="name">
          {(field) => (
            <field.TextField label="pages.manage.menu.name" required />
          )}
        </form.AppField>
        <form.AppField name="price">
          {(field) => (
            <field.NumberField
              label="pages.manage.menu.price"
              prefix="$"
              decimalScale={2}
              fixedDecimalScale
              thousandSeparator
              inputProps={{ inputMode: "decimal" }}
              required
            />
          )}
        </form.AppField>
        <form.AppField name="image">
          {(field) => <FoodImagePicker key={field.name} />}
        </form.AppField>
      </form.SheetForm>
    </form.AppForm>
  );
}

export function AddStaffForm(props: FormSheetHandlers & { standId: number }) {
  const { standId, onSaved, onDirtyChange } = props;

  const trpc = useTRPC();
  const toasts = useToasts();
  const add = useMutation(
    trpc.stand.addStaff.mutationOptions({
      onSuccess: () => onSaved(),
      onError: (error) =>
        toasts.queue({
          text:
            error.data?.code === "NOT_FOUND"
              ? tKey("pages.manage.staff.not_found")
              : error.data?.code === "CONFLICT"
                ? tKey("pages.manage.staff.conflict")
                : tKey("pages.manage.staff.error"),
        }),
    }),
  );

  const form = useAppForm({
    defaultValues: { email: "" },
    validators: { onSubmit: staffSchema },
    onSubmit: ({ value }) => add.mutate({ ...value, standId }),
  });
  useOnFormDirtyChange(form, onDirtyChange);

  return (
    <form.AppForm>
      <form.SheetForm
        footer={
          <form.SheetFormFooter
            status={add.status}
            onStatusReset={() => add.reset()}
            submitLabel="pages.manage.staff.add"
          />
        }
      >
        <form.AppField name="email">
          {(field) => (
            <field.TextField
              label="pages.manage.staff.email"
              inputProps={{ type: "email", autoComplete: "off" }}
              required
            />
          )}
        </form.AppField>
        <Typography
          className="-mt-4 ps-2 text-sm text-muted-foreground"
          text="pages.manage.staff.hint"
        />
      </form.SheetForm>
    </form.AppForm>
  );
}
