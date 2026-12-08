import type { inferRouterOutputs } from "@trpc/server";
import { cn } from "cn";
import dayjs from "dayjs";
import { Undo2 } from "lucide-react";

import { IconButton } from "@/components/custom/button/IconButton";
import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import { Card, CardContent } from "@/components/shadcn/ui/card";
import { formatPrice } from "@/helper/formatPrice";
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
          onClick={onOpen}
        >
          <Typography
            className="sr-only"
            text="pages.queue.edit.open"
            textOptions={{ id: order.id }}
          />
        </Button>
      )}
      <CardContent className="flex flex-col gap-2 px-3">
        <div className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
          <Typography text="pages.queue.order" textOptions={{ id: order.id }} />
          <span>{dayjs(order.createdAt).format("h:mm A")}</span>
        </div>
        <ul className="text-sm font-medium">
          {order.items.map((item) => (
            <li key={item.id}>
              <Typography
                text="pages.queue.item"
                textOptions={{
                  quantity: item.quantity,
                  name: item.name,
                }}
              />
            </li>
          ))}
        </ul>
        <div className="flex items-end justify-between gap-2 text-xs text-muted-foreground">
          <Typography
            className="min-w-0 wrap-break-word"
            text="pages.queue.customer"
            textOptions={{
              name: order.customerName,
              ticket: order.ticketCode,
            }}
          />
          <span>{formatPrice(order.totalCents)}</span>
        </div>
        <div className="relative flex gap-2 self-stretch">
          {previous && (
            <IconButton
              icon={Undo2}
              label={`pages.queue.back.${previous}`}
              // As tall as the button beside it
              className="size-8"
              onClick={() => onMove?.(previous)}
            />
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
