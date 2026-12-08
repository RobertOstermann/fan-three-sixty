import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { inferRouterOutputs } from "@trpc/server";
import { Trash2 } from "lucide-react";

import { ConfirmDialog } from "@/components/custom/dialog/ConfirmDialog";
import type { FormSheetHandlers } from "@/components/custom/dialog/FormSheet";
import { FormSheet } from "@/components/custom/dialog/FormSheet";
import { LoadError } from "@/components/custom/LoadError";
import { QuantityStepper } from "@/components/custom/QuantityStepper";
import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import { useOnFormDirtyChange } from "@/components/tanstack/form/utilities/useOnFormDirtyChange";
import { useAppForm } from "@/helper/tanstack/tanstackFormHook";
import { useTRPC } from "@/helper/trpc";
import { Utilities } from "@/helper/utilities";
import { tKey } from "@/i18n/constants";
import type { Order } from "@/routes/_app/-components/queue/OrderCard";
import { MAX_QUANTITY } from "@/server/orders/orderSchema";
import type { AppRouter } from "@/server/trpc/router";
import { useToasts } from "@/store/local/toast/useToasts";

type Line = inferRouterOutputs<AppRouter>["orders"]["menu"][number];

const formatCents = (cents: number) =>
  Utilities.formatNumber(cents / 100, "en-US", {
    style: "currency",
    currency: "USD",
  });

/** Edits or deletes an unfinished order */
export function OrderSheet(props: {
  standId: number;
  /** The order the URL asks for */
  orderId: number | undefined;
  /** The unfinished orders, once loaded */
  orders: Order[] | undefined;
  /** Whether the orders failed to load */
  isError: boolean;
  onClose: () => void;
}) {
  const { standId, orderId, orders, isError, onClose } = props;

  const trpc = useTRPC();
  const menu = useQuery(
    trpc.orders.menu.queryOptions(
      { standId },
      { enabled: orderId !== undefined },
    ),
  );

  // Remembered, so the sheet keeps its content while it animates closed
  const [shown, setShown] = useState<Order>();
  const found = orders?.find((order) => order.id === orderId);
  if (found && found !== shown) setShown(found);
  const order = orderId === undefined || orderId === shown?.id ? shown : found;

  return (
    <FormSheet
      open={orderId !== undefined}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
      title={tKey("pages.queue.edit.title")}
      titleOptions={{ id: orderId ?? shown?.id ?? 0 }}
      isLoading={!isError && !menu.isError && (!menu.data || !orders)}
      error={
        isError && !orders ? (
          <Typography
            className="p-4 text-muted-foreground"
            text="pages.queue.load_error"
          />
        ) : menu.isError && !menu.data ? (
          <LoadError
            text="pages.queue.edit.load_error"
            onRetry={() => void menu.refetch()}
          />
        ) : (
          !order && (
            <Typography
              className="p-4 text-muted-foreground"
              text="pages.queue.edit.not_found"
            />
          )
        )
      }
    >
      {(handlers) =>
        order &&
        menu.data && (
          <OrderForm
            standId={standId}
            order={order}
            menu={menu.data}
            {...handlers}
          />
        )
      }
    </FormSheet>
  );
}

function OrderForm(
  props: FormSheetHandlers & { standId: number; order: Order; menu: Line[] },
) {
  const { standId, order, menu, onSaved, onDirtyChange } = props;

  const trpc = useTRPC();
  const toasts = useToasts();
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  // Read once, so a refresh doesn't reset the form. The order's own lines come
  // first, at the price they were ordered at
  const [{ lines, quantities }] = useState(() => ({
    lines: [
      ...order.items,
      ...menu.filter((item) =>
        order.items.every((line) => line.menuItemId !== item.menuItemId),
      ),
    ],
    quantities: Object.fromEntries(
      order.items.map((item) => [item.menuItemId, item.quantity]),
    ) as Record<number, number>,
  }));

  const update = useMutation(
    trpc.orders.update.mutationOptions({
      onSuccess: onSaved,
      onError: () =>
        toasts.queue({ text: tKey("pages.queue.edit.save_error") }),
    }),
  );
  const remove = useMutation(
    trpc.orders.delete.mutationOptions({
      onSuccess: () => {
        setIsConfirmOpen(false);
        onSaved();
      },
      onError: () => {
        setIsConfirmOpen(false);
        toasts.queue({ text: tKey("pages.queue.edit.delete_error") });
      },
    }),
  );

  const toLines = (values: Record<number, number>) =>
    lines
      .map(({ menuItemId }) => ({
        menuItemId,
        quantity: values[menuItemId] ?? 0,
      }))
      .filter((line) => line.quantity > 0);

  const form = useAppForm({
    defaultValues: { quantities },
    onSubmit: ({ value }) =>
      update.mutate({
        standId,
        orderId: order.id,
        lines: toLines(value.quantities),
      }),
  });
  useOnFormDirtyChange(form, onDirtyChange);

  return (
    <form.AppForm>
      <form.SheetForm
        footer={
          <>
            <form.Subscribe selector={(state) => state.values.quantities}>
              {(values) => {
                const isEmpty = toLines(values).length === 0;
                const total = lines.reduce(
                  (sum, line) =>
                    sum + line.priceCents * (values[line.menuItemId] ?? 0),
                  0,
                );

                return (
                  <>
                    <div className="flex justify-between gap-2 border-t px-4 pt-4 font-medium">
                      <Typography text="pages.queue.edit.total" />
                      <span>{formatCents(total)}</span>
                    </div>
                    {isEmpty && (
                      <Typography
                        className="px-4 pt-2 text-sm text-destructive"
                        text="pages.queue.edit.empty"
                      />
                    )}
                    <form.SheetFormFooter
                      status={update.status}
                      onStatusReset={() => update.reset()}
                      disabled={isEmpty}
                    >
                      <Button
                        type="button"
                        size="lg"
                        variant="destructive"
                        disabled={update.isPending}
                        onClick={() => setIsConfirmOpen(true)}
                      >
                        <Trash2 />
                        <Typography text="pages.queue.edit.delete" />
                      </Button>
                    </form.SheetFormFooter>
                  </>
                );
              }}
            </form.Subscribe>
            <ConfirmDialog
              open={isConfirmOpen}
              onOpenChange={setIsConfirmOpen}
              title="pages.queue.edit.delete"
              description="pages.queue.edit.delete_description"
              descriptionOptions={{ id: order.id, name: order.customerName }}
              confirmLabel="pages.queue.edit.delete"
              status={remove.status}
              onStatusReset={() => remove.reset()}
              onConfirm={() => remove.mutate({ standId, orderId: order.id })}
            />
          </>
        }
      >
        <ul className="flex flex-col divide-y">
          {lines.map((line) => (
            <li
              key={line.menuItemId}
              className="flex items-center justify-between gap-4 py-2"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium wrap-break-word">
                  {line.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatCents(line.priceCents)}
                </p>
              </div>
              <form.Field name="quantities">
                {(field) => (
                  <QuantityStepper
                    name={line.name}
                    value={field.state.value[line.menuItemId] ?? 0}
                    max={MAX_QUANTITY}
                    onChange={(value) =>
                      field.handleChange({
                        ...field.state.value,
                        [line.menuItemId]: value,
                      })
                    }
                  />
                )}
              </form.Field>
            </li>
          ))}
        </ul>
      </form.SheetForm>
    </form.AppForm>
  );
}
