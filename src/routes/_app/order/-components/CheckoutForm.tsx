import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import type { FormSheetHandlers } from "@/components/custom/dialog/FormSheet";
import { Typography } from "@/components/custom/Typography";
import { useOnFormDirtyChange } from "@/components/tanstack/form/utilities/useOnFormDirtyChange";
import { formatPrice } from "@/helper/formatPrice";
import { useAppForm } from "@/helper/tanstack/tanstackFormHook";
import { useTRPC } from "@/helper/trpc";
import { tKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";
import { checkoutSchema } from "@/server/orders/orderSchema";
import { useToasts } from "@/store/local/toast/useToasts";

export type CartLine = {
  itemId: number;
  name: string;
  priceCents: number;
  quantity: number;
};

const ERRORS = {
  BAD_REQUEST: tKey("pages.order.checkout.bad_ticket"),
  PRECONDITION_FAILED: tKey("pages.order.checkout.closed"),
  NOT_FOUND: tKey("pages.order.checkout.closed"),
  CONFLICT: tKey("pages.order.checkout.item_gone"),
};

/** The cart's summary and the ticket code, then places the order */
export function CheckoutForm(
  props: FormSheetHandlers & { standId: number; lines: CartLine[] },
) {
  const { standId, lines, onSaved, onDirtyChange } = props;

  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const toasts = useToasts();
  const { t } = useTranslation();

  const place = useMutation(
    trpc.customer.placeOrder.mutationOptions({
      onSuccess: ({ id }) => {
        onSaved();
        void navigate({
          to: "/order/status/$orderId",
          params: { orderId: id },
        });
      },
      onError: (error) => {
        const code = error.data?.code;
        toasts.queue({
          text:
            code && code in ERRORS
              ? ERRORS[code as keyof typeof ERRORS]
              : tKey("pages.order.checkout.error"),
        });
        // The menu may have changed
        void queryClient.invalidateQueries({
          queryKey: trpc.customer.menu.queryKey({ standId }),
        });
      },
    }),
  );

  const form = useAppForm({
    defaultValues: { ticketCode: "" },
    validators: { onSubmit: checkoutSchema },
    onSubmit: ({ value }) =>
      place.mutate({
        standId,
        ticketCode: value.ticketCode,
        items: lines.map(({ itemId, quantity }) => ({ itemId, quantity })),
      }),
  });
  useOnFormDirtyChange(form, onDirtyChange);

  const total = lines.reduce(
    (sum, line) => sum + line.priceCents * line.quantity,
    0,
  );

  return (
    <form.AppForm>
      <form.SheetForm
        footer={
          <form.SheetFormFooter
            status={place.status}
            onStatusReset={() => place.reset()}
            submitLabel="pages.order.checkout.place"
          />
        }
      >
        <ul className="flex flex-col gap-1 ps-2 text-sm">
          {lines.map((line) => (
            <li key={line.itemId} className="flex justify-between gap-3">
              <span>{t("pages.queue.item", line)}</span>
              <span>{formatPrice(line.priceCents * line.quantity)}</span>
            </li>
          ))}
          <li className="flex justify-between gap-3 border-t pt-1 font-semibold">
            <Typography text="pages.order.total" />
            <span>{formatPrice(total)}</span>
          </li>
        </ul>
        <form.AppField name="ticketCode">
          {(field) => (
            <field.TextField
              label="pages.order.checkout.ticket"
              inputProps={{ autoComplete: "off" }}
              required
            />
          )}
        </form.AppField>
        <Typography
          className="-mt-4 ps-2 text-sm text-muted-foreground"
          text="pages.order.checkout.hint"
        />
      </form.SheetForm>
    </form.AppForm>
  );
}
