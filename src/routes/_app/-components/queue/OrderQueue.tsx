import { useState } from "react";
import type { DragEndEvent } from "@dnd-kit/core";
import {
  DndContext,
  DragOverlay,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  useIsFetching,
  useMutation,
  useQueries,
  useQueryClient,
} from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { cn } from "cn";
import { History, RefreshCw } from "lucide-react";

import { ConfirmDialog } from "@/components/custom/dialog/ConfirmDialog";
import { LoadError } from "@/components/custom/LoadError";
import { PageHeader } from "@/components/custom/PageHeader";
import { SearchTabs } from "@/components/custom/SearchTabs";
import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { useTRPC } from "@/helper/trpc";
import { tKey } from "@/i18n/constants";
import { CompletedOrders } from "@/routes/_app/-components/queue/CompletedOrders";
import type { Order } from "@/routes/_app/-components/queue/OrderCard";
import { OrderCard } from "@/routes/_app/-components/queue/OrderCard";
import { OrderColumn } from "@/routes/_app/-components/queue/OrderColumn";
import { OrderSheet } from "@/routes/_app/-components/queue/OrderSheet";
import { useCardAnimation } from "@/routes/_app/-components/queue/useCardAnimation";
import type { OrderStatus } from "@/server/orders/orderStatus";
import { canMove, OPEN_STATUSES } from "@/server/orders/orderStatus";
import { useToasts } from "@/store/local/toast/useToasts";

const TAB_LABELS = {
  pending: tKey("pages.queue.tabs.pending"),
  in_progress: tKey("pages.queue.tabs.in_progress"),
  ready: tKey("pages.queue.tabs.ready"),
};

type Dragged = { id: number; status: OrderStatus };

/**
 * A stand's orders as a board. Wide screens show every status and allow
 * dragging; phones show the tab's status.
 */
export function OrderQueue(props: {
  standId: number;
  tab: (typeof OPEN_STATUSES)[number];
  /** The completed orders in place of the board */
  showCompleted?: boolean;
  openOrderId: number | undefined;
  /**
   * Set when the queue sits below another section, with the control that picks
   * whose orders it shows
   */
  standPicker?: React.ReactNode;
}) {
  const { standId, tab, openOrderId, standPicker, showCompleted } = props;

  const navigate = useNavigate();
  const setOpenOrder = (order: number | undefined) =>
    void navigate({
      to: ".",
      search: (previous: object) => ({ ...previous, order }),
      resetScroll: false,
    });

  const toggleCompleted = () =>
    void navigate({
      to: ".",
      search: (previous: object) => ({
        ...previous,
        completed: showCompleted ? undefined : true,
      }),
      resetScroll: false,
    });

  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const toasts = useToasts();
  const [dragged, setDragged] = useState<Dragged>();
  const { boardRef, dropAt } = useCardAnimation();

  // A distance and a delay, so clicking buttons and scrolling still work
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 8 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 250, tolerance: 5 },
    }),
  );

  const listKey = (status: OrderStatus) =>
    trpc.orders.list.queryKey({ standId, status });

  const queries = useQueries({
    queries: OPEN_STATUSES.map((status) =>
      trpc.orders.list.queryOptions({ standId, status }, { staleTime: 0 }),
    ),
  });
  const isRefreshing =
    useIsFetching({ queryKey: trpc.orders.list.queryKey() }) > 0;
  const refresh = async () => {
    const results = await Promise.all(queries.map((query) => query.refetch()));
    void queryClient.invalidateQueries({
      queryKey: listKey("completed"),
    });
    // The orders already loaded stay on screen, so say they may be out of date
    if (results.some((result) => result.isError && result.data)) {
      toasts.queue({ text: tKey("components.refresh_error") });
    }
  };

  const mutation = useMutation(
    trpc.orders.move.mutationOptions({
      // Moves the card at once, without waiting for the server
      onMutate: async ({ orderId, from, to }) => {
        await queryClient.cancelQueries({
          queryKey: trpc.orders.list.queryKey(),
        });

        const order = queryClient
          .getQueryData(listKey(from))
          ?.find((item) => item.id === orderId);
        if (!order) return;

        queryClient.setQueryData(listKey(from), (orders) =>
          orders?.filter((item) => item.id !== orderId),
        );
        queryClient.setQueryData(listKey(to), (orders) => {
          if (!orders) return orders;
          // The same order the server uses: newest first once completed
          const direction = to === "completed" ? -1 : 1;

          return [...orders, order].sort(
            (a, b) =>
              direction * (a.createdAt.getTime() - b.createdAt.getTime()),
          );
        });
      },
      onError: () => toasts.queue({ text: tKey("pages.queue.move_error") }),
      // The server has the last word, which also undoes a failed move
      onSettled: () =>
        queryClient.invalidateQueries({
          queryKey: trpc.orders.list.queryKey(),
        }),
    }),
  );

  const move = (orderId: number, from: OrderStatus, to: OrderStatus) =>
    mutation.mutate({ standId, orderId, from, to });

  // Kept after closing, so the dialog keeps its text while it animates out
  const [deleting, setDeleting] = useState<Order>();
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const remove = useMutation(
    trpc.orders.delete.mutationOptions({
      onError: () =>
        toasts.queue({ text: tKey("pages.queue.edit.delete_error") }),
      onSettled: () => {
        setIsDeleteOpen(false);
        return queryClient.invalidateQueries({
          queryKey: trpc.orders.list.queryKey(),
        });
      },
    }),
  );

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    setDragged(undefined);
    // Only columns that may take the card accept a drop
    if (dragged && over) {
      const rect = active.rect.current.translated;
      if (rect) dropAt(dragged.id, rect);
      move(dragged.id, dragged.status, over.id as OrderStatus);
    }
  };

  const draggedOrder =
    dragged &&
    queries[
      OPEN_STATUSES.findIndex((status) => status === dragged.status)
    ]?.data?.find((order) => order.id === dragged.id);

  // A failed refresh keeps showing the orders already loaded
  const isFailed = queries.some((query) => query.isError && !query.data);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4">
      <PageHeader
        titleAs={standPicker ? "h2" : "h1"}
        title={<Typography text="pages.queue.title" />}
        subtitle={<Typography text="pages.queue.description" />}
        actions={
          <>
            {standPicker}
            <Button variant="outline" onClick={toggleCompleted}>
              <History />
              <Typography
                text={
                  showCompleted
                    ? "pages.queue.show_board"
                    : "pages.queue.show_completed"
                }
              />
            </Button>
            <Button
              variant="outline"
              disabled={isRefreshing}
              onClick={() => void refresh()}
            >
              <RefreshCw className={cn(isRefreshing && "animate-spin")} />
              <Typography text="pages.queue.refresh" />
            </Button>
          </>
        }
      />
      {showCompleted ? (
        <CompletedOrders
          standId={standId}
          onReopen={(orderId) => move(orderId, "completed", "ready")}
        />
      ) : (
        <>
          <div className="md:hidden">
            <SearchTabs
              tabs={OPEN_STATUSES}
              current={tab}
              labels={TAB_LABELS}
              label="pages.queue.tabs.label"
            />
          </div>
          {isFailed ? (
            <LoadError
              text="pages.queue.load_error"
              onRetry={() => void refresh()}
            />
          ) : queries.some((query) => !query.data) ? (
            <Skeleton className="h-60 w-full" />
          ) : (
            <DndContext
              id="order-queue"
              sensors={sensors}
              onDragStart={({ active }) =>
                setDragged(active.data.current as Dragged)
              }
              onDragCancel={() => setDragged(undefined)}
              onDragEnd={onDragEnd}
            >
              <div
                ref={boardRef}
                className="relative grid flex-1 gap-3 md:grid-cols-3"
              >
                {OPEN_STATUSES.map((status, index) => (
                  <OrderColumn
                    key={status}
                    status={status}
                    label={TAB_LABELS[status]}
                    orders={queries[index]?.data ?? []}
                    isHiddenOnPhone={status !== tab}
                    canDrop={!!dragged && canMove(dragged.status, status)}
                    onMove={(orderId, to) => move(orderId, status, to)}
                    onOpen={setOpenOrder}
                    onDelete={(order) => {
                      setDeleting(order);
                      setIsDeleteOpen(true);
                    }}
                  />
                ))}
              </div>
              {/* The board animates the drop; this one flies back to the start */}
              <DragOverlay dropAnimation={null}>
                {draggedOrder && (
                  <OrderCard
                    order={draggedOrder}
                    status={dragged.status}
                    className="rotate-2 cursor-grabbing shadow-xl"
                  />
                )}
              </DragOverlay>
            </DndContext>
          )}
        </>
      )}
      <ConfirmDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="pages.queue.edit.delete"
        description="pages.queue.edit.delete_description"
        descriptionOptions={{
          id: deleting?.id,
          name: deleting?.customerName,
        }}
        confirmLabel="pages.queue.edit.delete"
        status={remove.status}
        onStatusReset={() => remove.reset()}
        onConfirm={() => {
          if (deleting) remove.mutate({ standId, orderId: deleting.id });
        }}
      />
      <OrderSheet
        standId={standId}
        orderId={openOrderId}
        orders={
          queries[0]?.data && queries[1]?.data
            ? [...queries[0].data, ...queries[1].data]
            : undefined
        }
        isError={isFailed}
        onClose={() => setOpenOrder(undefined)}
      />
    </div>
  );
}
