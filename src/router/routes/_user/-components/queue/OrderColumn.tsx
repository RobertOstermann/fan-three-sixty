import { useState } from "react";
import { useDndMonitor, useDraggable, useDroppable } from "@dnd-kit/core";
import { cn } from "cn";
import { ArrowRight, Trash2, Undo2 } from "lucide-react";

import type { Order } from "@/router/routes/_user/-components/queue/OrderCard";
import { OrderCard } from "@/router/routes/_user/-components/queue/OrderCard";

import { Typography } from "@/components/custom/Typography";
import { Badge } from "@/components/shadcn/ui/badge";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/shadcn/ui/context-menu";
import type { TranslationKey } from "@/i18n/constants";
import type { OPEN_STATUSES, OrderStatus } from "@/server/orders/orderStatus";
import { canMove, ORDER_STATUSES } from "@/server/orders/orderStatus";

const DOT_CLASSES = {
  pending: "bg-cherry-500",
  in_progress: "bg-popcorn-300",
  ready: "bg-green-500",
};

function DraggableOrder(props: {
  order: Order;
  status: OrderStatus;
  onMove: (to: OrderStatus) => void;
  onOpen?: () => void;
  onDelete: () => void;
}) {
  const { order, status, onMove, onOpen, onDelete } = props;

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // Only the pointer listeners: keyboard users have the card's button
  const { setNodeRef, listeners, isDragging } = useDraggable({
    id: order.id,
    data: { id: order.id, status },
  });

  // A long press both lifts the card and opens the menu; moving means a drag
  useDndMonitor({
    onDragMove: ({ active, delta }) => {
      if (active.id === order.id && Math.hypot(delta.x, delta.y) > 5) {
        setIsMenuOpen(false);
      }
    },
  });

  return (
    <ContextMenu open={isMenuOpen} onOpenChange={setIsMenuOpen}>
      <ContextMenuTrigger
        render={<li ref={setNodeRef} {...listeners} />}
        data-order-id={order.id}
        className={cn("md:cursor-grab", isDragging && "opacity-40")}
      >
        <OrderCard
          order={order}
          status={status}
          onMove={onMove}
          onOpen={onOpen}
        />
      </ContextMenuTrigger>
      <ContextMenuContent className="min-w-56">
        {ORDER_STATUSES.filter((to) => canMove(status, to)).map((to) => {
          const isBack =
            ORDER_STATUSES.indexOf(to) < ORDER_STATUSES.indexOf(status);

          return (
            <ContextMenuItem key={to} onClick={() => onMove(to)}>
              {isBack ? <Undo2 /> : <ArrowRight />}
              <Typography
                text={
                  isBack
                    ? `pages.queue.back.${to}`
                    : `pages.queue.advance.${to}`
                }
              />
            </ContextMenuItem>
          );
        })}
        <ContextMenuSeparator />
        {/* Like editing, only until the order is ready */}
        <ContextMenuItem
          variant="destructive"
          disabled={status === "ready"}
          onClick={onDelete}
        >
          <Trash2 />
          <Typography text="pages.queue.edit.delete" />
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}

/** One status of the board, which takes cards dragged from the others */
export function OrderColumn(props: {
  status: (typeof OPEN_STATUSES)[number];
  label: TranslationKey;
  orders: Order[];
  isHiddenOnPhone: boolean;
  /** Whether the card being dragged may be dropped here */
  canDrop: boolean;
  onMove: (orderId: number, to: OrderStatus) => void;
  onOpen: (orderId: number) => void;
  onDelete: (order: Order) => void;
}) {
  const { status, label, orders, isHiddenOnPhone, canDrop } = props;
  const { onMove, onOpen, onDelete } = props;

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
              onOpen={status === "ready" ? undefined : () => onOpen(order.id)}
              onDelete={() => onDelete(order)}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
