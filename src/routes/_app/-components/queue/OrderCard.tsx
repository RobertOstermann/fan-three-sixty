import type { inferRouterOutputs } from "@trpc/server";
import { cn } from "cn";
import dayjs from "dayjs";
import { Undo2 } from "lucide-react";

import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import { Card, CardContent } from "@/components/shadcn/ui/card";
import { Utilities } from "@/helper/utilities";
import { useTranslation } from "@/i18n/hooks";
import type { OrderStatus } from "@/server/orders/orderStatus";
import { ORDER_STATUSES } from "@/server/orders/orderStatus";
import type { AppRouter } from "@/server/trpc/router";

export type Order = inferRouterOutputs<AppRouter>["orders"]["list"][number];

export function OrderCard(props: {
  order: Order;
  status: OrderStatus;
  /** Absent on the copy being dragged */
  onMove?: (to: OrderStatus) => void;
  /** Makes the card clickable */
  onOpen?: () => void;
  className?: string;
}) {
  const { order, status, onMove, onOpen, className } = props;

  const { t } = useTranslation();
  const index = ORDER_STATUSES.indexOf(status);
  // The buttons go one step either way; dragging can go further back
  const previous = ORDER_STATUSES[index - 1];
  const next = ORDER_STATUSES[index + 1];

  return (
    <Card
      className={cn(
        "relative gap-2 py-3",
        onOpen && "hover:bg-accent/50",
        className,
      )}
    >
      {/* Covers the card; the move buttons sit above it */}
      {onOpen && (
        <Button
          variant="ghost"
          className="absolute inset-0 h-auto w-full hover:bg-transparent md:cursor-grab dark:hover:bg-transparent"
          aria-label={t("pages.queue.edit.open", { id: order.id })}
          onClick={onOpen}
        />
      )}
      <CardContent className="flex flex-col gap-2 px-3">
        <div className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
          <span>{t("pages.queue.order", { id: order.id })}</span>
          <span>{dayjs(order.createdAt).format("h:mm A")}</span>
        </div>
        <ul className="text-sm font-medium">
          {order.items.map((item) => (
            <li key={item.id}>
              {t("pages.queue.item", {
                quantity: item.quantity,
                name: item.name,
              })}
            </li>
          ))}
        </ul>
        <div className="flex items-end justify-between gap-2 text-xs text-muted-foreground">
          <span className="min-w-0 wrap-break-word">
            {t("pages.queue.customer", {
              name: order.customerName,
              ticket: order.ticketCode,
            })}
          </span>
          <span>
            {Utilities.formatNumber(order.totalCents / 100, "en-US", {
              style: "currency",
              currency: "USD",
            })}
          </span>
        </div>
        <div className="relative flex gap-2 self-stretch">
          {previous && (
            <Button
              size="sm"
              variant="ghost"
              aria-label={t(`pages.queue.back.${previous}`)}
              title={t(`pages.queue.back.${previous}`)}
              onClick={() => onMove?.(previous)}
            >
              <Undo2 />
            </Button>
          )}
          {next && (
            <Button
              size="sm"
              variant="outline"
              className="flex-1"
              onClick={() => onMove?.(next)}
            >
              <Typography text={`pages.queue.advance.${next}`} />
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
