import { Link } from "@tanstack/react-router";
import { cn } from "cn";
import { ChevronRight } from "lucide-react";

import { OrderProgress } from "@/router/routes/_user/order/-components/OrderProgress";

import { Typography } from "@/components/custom/Typography";
import { formatPrice } from "@/helper/formatPrice";
import { useTranslation } from "@/i18n/hooks";
import type { OrderStatus } from "@/server/orders/orderStatus";

type Props = {
  order: {
    id: number;
    standName: string;
    status: OrderStatus;
    totalCents: number;
    items: { id: number; name: string; quantity: number }[];
  };
};

/** An order still on the way or waiting at the stand */
export function CurrentOrderCard(props: Props) {
  const { order } = props;

  const { t } = useTranslation();

  return (
    <Link
      to="/order/status/$orderId"
      params={{ orderId: order.id }}
      className={cn(
        "flex flex-col gap-4 rounded-2xl border bg-card p-4 shadow-sm hover:shadow-md",
        order.status === "ready" && "border-success bg-success/10",
      )}
    >
      <span className="flex items-center gap-3">
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-lg font-semibold">
            {order.standName}
          </span>
          <Typography
            className="text-sm text-muted-foreground"
            text="pages.order.summary"
            textOptions={{
              id: order.id,
              total: formatPrice(order.totalCents),
            }}
          />
          <span className="truncate text-sm text-muted-foreground">
            {order.items.map((item) => t("pages.queue.item", item)).join(", ")}
          </span>
        </span>
        <ChevronRight aria-hidden className="shrink-0 rtl:rotate-180" />
      </span>
      <OrderProgress status={order.status} />
    </Link>
  );
}
