import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import type { FormSheetHandlers } from "@/components/custom/dialog/FormSheet";
import { Typography } from "@/components/custom/Typography";
import { formatPrice } from "@/helper/formatPrice";
import { useAppForm } from "@/helper/tanstack/tanstackFormHook";
import { useTRPC } from "@/helper/trpc";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";
import { totalCents } from "@/server/orders/orderTotal";
import { useToasts } from "@/store/local/toast/useToasts";

export type CartLine = {
  itemId: number;
  name: string;
  priceCents: number;
  quantity: number;
};

const ERRORS = {
  PRECONDITION_FAILED: "pages.order.checkout.closed",
  NOT_FOUND: "pages.order.checkout.closed",
  CONFLICT: "pages.order.checkout.item_gone",
} satisfies Record<string, TranslationKey>;

/** The cart's summary, then places the order */
export function CheckoutForm(
  props: Pick<FormSheetHandlers, "onSaved"> & {
    standId: number;
    lines: CartLine[];
  },
) {
  const { standId, lines, onSaved } = props;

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
              : "pages.order.checkout.error",
        });
        // The menu may have changed
        void queryClient.invalidateQueries({
          queryKey: trpc.customer.menu.queryKey({ standId }),
        });
      },
    }),
  );

  const form = useAppForm({
    onSubmit: () =>
      place.mutate({
        standId,
        items: lines.map(({ itemId, quantity }) => ({
          menuItemId: itemId,
          quantity,
        })),
      }),
  });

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
            <span>{formatPrice(totalCents(lines))}</span>
          </li>
        </ul>
        <Typography
          className="text-sm text-muted-foreground"
          text="pages.order.checkout.hint"
        />
      </form.SheetForm>
    </form.AppForm>
  );
}
