import { useDraggable, useDroppable } from "@dnd-kit/core";
import { cn } from "cn";

import { Typography } from "@/components/custom/Typography";
import { Badge } from "@/components/shadcn/ui/badge";
import type { TranslationKey } from "@/i18n/constants";
import type { Order } from "@/routes/_app/-components/queue/OrderCard";
import { OrderCard } from "@/routes/_app/-components/queue/OrderCard";
import type { OrderStatus } from "@/server/orders/orderStatus";

const DOT_CLASSES = {
  pending: "bg-cherry-500",
  in_progress: "bg-popcorn-300",
  completed: "bg-green-500",
};

function DraggableOrder(props: {
  order: Order;
  status: OrderStatus;
  onMove: (to: OrderStatus) => void;
  onOpen?: () => void;
}) {
  const { order, status, onMove, onOpen } = props;

  // Only the pointer listeners: keyboard users have the card's button
  const { setNodeRef, listeners, isDragging } = useDraggable({
    id: order.id,
    data: { id: order.id, status },
  });

  return (
    <li
      ref={setNodeRef}
      {...listeners}
      data-order-id={order.id}
      className={cn("select-none md:cursor-grab", isDragging && "opacity-40")}
    >
      <OrderCard
        order={order}
        status={status}
        onMove={onMove}
        onOpen={onOpen}
      />
    </li>
  );
}

/** One status of the board, which takes cards dragged from the others */
export function OrderColumn(props: {
  status: OrderStatus;
  label: TranslationKey;
  orders: Order[];
  isHiddenOnPhone: boolean;
  /** Whether the card being dragged may be dropped here */
  canDrop: boolean;
  onMove: (orderId: number, to: OrderStatus) => void;
  onOpen: (orderId: number) => void;
}) {
  const { status, label, orders, isHiddenOnPhone, canDrop, onMove, onOpen } =
    props;

  const { setNodeRef, isOver } = useDroppable({
    id: status,
    disabled: !canDrop,
  });

  return (
    <section
      ref={setNodeRef}
      className={cn(
        "flex min-w-0 flex-col gap-2 rounded-xl border border-transparent bg-muted/60 p-2",
        canDrop && "border-dashed border-primary",
        isOver && "bg-primary/10",
        isHiddenOnPhone && "hidden md:flex",
      )}
    >
      <h2 className="flex items-center gap-2 px-1 text-sm font-medium">
        <span
          aria-hidden
          className={cn("size-2 rounded-full", DOT_CLASSES[status])}
        />
        <Typography text={label} />
        <Badge variant="secondary">{orders.length}</Badge>
      </h2>
      {orders.length === 0 ? (
        <div className="px-1 py-6 text-center text-sm text-muted-foreground">
          <Typography text={`pages.queue.empty.${status}`} />
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {orders.map((order) => (
            <DraggableOrder
              key={order.id}
              order={order}
              status={status}
              onMove={(to) => onMove(order.id, to)}
              onOpen={
                status === "completed" ? undefined : () => onOpen(order.id)
              }
            />
          ))}
        </ul>
      )}
    </section>
  );
}
