import { useQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { cn } from "cn";
import dayjs from "dayjs";

import { NotFoundComponent } from "@/router/components/NotFoundComponent";
import { OrderProgress } from "@/router/routes/_user/order/-components/OrderProgress";
import { STATUS_ICONS } from "@/router/routes/_user/order/-components/orderStatusStyle";
import { requirePage } from "@/router/utils/requireRole";
import { pageHead } from "@/router/utils/seo";

import { FoodImage } from "@/components/custom/FoodImage";
import { LoadError } from "@/components/custom/LoadError";
import {
  Breadcrumb,
  BreadcrumbLink,
  BreadcrumbPage,
  PageHeader,
} from "@/components/custom/PageHeader";
import { RefreshButton } from "@/components/custom/RefreshButton";
import { Typography } from "@/components/custom/Typography";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { formatPrice } from "@/helper/formatPrice";
import { useTRPC } from "@/helper/trpc";
import { idParamSchema } from "@/server/ids";

export const Route = createFileRoute("/_user/order/status/$orderId")({
  params: {
    parse: ({ orderId }) => ({
      orderId: idParamSchema.parse(orderId),
    }),
  },
  beforeLoad: ({ context, params }) => {
    requirePage(context.viewer, "/order");
    if (!params.orderId) throw notFound();
  },
  head: pageHead("pages.order.checkout.title"),
  component: OrderStatusPage,
});

function OrderStatusPage() {
  const { orderId } = Route.useParams();
  const trpc = useTRPC();
  const order = useQuery(
    trpc.customer.order.queryOptions({ orderId }, { staleTime: 0 }),
  );

  if (order.isPending)
    return <Skeleton className="mx-auto h-96 w-full max-w-xl" />;
  if (order.error?.data?.code === "NOT_FOUND") return <NotFoundComponent />;
  if (!order.data) return <LoadError onRetry={() => void order.refetch()} />;

  const { data } = order;
  const ready = data.status === "ready";
  const StatusIcon = STATUS_ICONS[data.status];
  const title = (
    <Typography text="pages.queue.order" textOptions={{ id: data.id }} />
  );

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4">
      <PageHeader
        breadcrumb={
          <Breadcrumb label="components.breadcrumb.label">
            <BreadcrumbLink key="order" to="/order">
              <Typography text="components.breadcrumb.stands" />
            </BreadcrumbLink>
            <BreadcrumbPage key="status">{title}</BreadcrumbPage>
          </Breadcrumb>
        }
        title={title}
        subtitle={
          <>
            {data.standName}
            {" · "}
            <Typography
              text="pages.order.placed"
              textOptions={{
                time: dayjs(data.createdAt).format("MMM D, h:mm A"),
              }}
            />
          </>
        }
        actions={
          <RefreshButton
            isFetching={order.isFetching}
            refetch={order.refetch}
          />
        }
      />
      <section
        className={cn(
          "flex flex-col items-center gap-4 rounded-2xl border bg-card p-5 text-center shadow-sm",
          ready && "border-success bg-success/10",
        )}
      >
        <span
          aria-hidden
          className={cn(
            "flex size-20 items-center justify-center rounded-full",
            ready ? "bg-success text-navy-900" : "bg-accent",
          )}
        >
          <StatusIcon className="size-10" />
        </span>
        <div aria-live="polite" className="flex flex-col gap-1">
          <Typography
            as="h2"
            className="text-2xl font-semibold"
            text={`pages.order.headline.${data.status}`}
          />
          <Typography
            as="p"
            className="text-muted-foreground"
            text={`pages.order.message.${data.status}`}
            textOptions={{ stand: data.standName }}
          />
        </div>
        <OrderProgress status={data.status} />
        <Typography
          as="p"
          className="text-xs text-muted-foreground"
          text="pages.order.updated"
          textOptions={{
            time: dayjs(order.dataUpdatedAt).format("h:mm A"),
          }}
        />
      </section>
      <section className="flex flex-col gap-3 rounded-2xl border bg-card p-4 shadow-sm">
        <Typography
          as="h2"
          className="text-lg font-semibold"
          text="pages.order.your_items"
        />
        <ul className="flex flex-col gap-3">
          {data.items.map((item) => (
            <li key={item.id} className="flex items-center gap-3">
              <FoodImage image={item.image} />
              <Typography
                className="min-w-0 flex-1"
                text="pages.queue.item"
                textOptions={item}
              />
              <span>{formatPrice(item.priceCents * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <div className="flex justify-between gap-3 border-t pt-3 text-lg font-semibold">
          <Typography text="pages.order.total" />
          <span>{formatPrice(data.totalCents)}</span>
        </div>
      </section>
      <section className="flex flex-col items-center gap-1 rounded-2xl border-2 border-dashed p-4 text-center">
        <Typography
          className="text-sm text-muted-foreground"
          text="pages.order.ticket"
        />
        <span className="font-mono text-2xl font-semibold tracking-wider">
          {data.ticketCode}
        </span>
        <Typography
          className="text-sm text-muted-foreground"
          text="pages.order.pay"
        />
      </section>
    </div>
  );
}
