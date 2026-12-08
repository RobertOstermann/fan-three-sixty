import { useQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { cn } from "cn";
import { RefreshCw } from "lucide-react";
import { z } from "zod";

import { LoadError } from "@/components/custom/LoadError";
import { NotFound } from "@/components/custom/NotFound";
import {
  Breadcrumb,
  BreadcrumbLink,
  BreadcrumbPage,
  PageHeader,
} from "@/components/custom/PageHeader";
import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { formatPrice } from "@/helper/formatPrice";
import { requirePage } from "@/helper/requireRole";
import { useTRPC } from "@/helper/trpc";
import { tKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";
import { ORDER_STATUSES } from "@/server/orders/orderStatus";
import { useToasts } from "@/store/local/toast/useToasts";

export const Route = createFileRoute("/_app/order/status/$orderId")({
  params: {
    parse: ({ orderId }) => ({
      orderId: z.coerce.number().int().positive().catch(0).parse(orderId),
    }),
  },
  beforeLoad: ({ context, params }) => {
    requirePage(context.viewer, "/order");
    if (!params.orderId) throw notFound();
  },
  component: OrderStatusPage,
});

function OrderStatusPage() {
  const { orderId } = Route.useParams();
  const trpc = useTRPC();
  const { t } = useTranslation();
  const toasts = useToasts();
  const order = useQuery(
    trpc.customer.order.queryOptions({ orderId }, { staleTime: 0 }),
  );

  const refresh = async () => {
    const { isError } = await order.refetch();
    // The last known status stays on screen, so say it may be out of date
    if (isError) toasts.queue({ text: tKey("components.refresh_error") });
  };

  if (order.isPending) return <Skeleton className="h-60 w-full" />;
  if (order.error?.data?.code === "NOT_FOUND") return <NotFound />;
  if (!order.data) return <LoadError onRetry={() => void order.refetch()} />;

  const { data } = order;
  const reached = ORDER_STATUSES.indexOf(data.status);
  const title = t("pages.queue.order", { id: data.id });

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-6">
      <PageHeader
        breadcrumb={
          <Breadcrumb label="pages.manage.breadcrumb">
            <BreadcrumbLink key="order" to="/order">
              <Typography text="pages.manage.back" />
            </BreadcrumbLink>
            <BreadcrumbPage key="status">{title}</BreadcrumbPage>
          </Breadcrumb>
        }
        title={title}
        subtitle={data.standName}
        actions={
          <Button
            variant="outline"
            disabled={order.isFetching}
            onClick={() => void refresh()}
          >
            <RefreshCw className={cn(order.isFetching && "animate-spin")} />
            <Typography text="pages.queue.refresh" />
          </Button>
        }
      />
      <ol className="grid grid-cols-3 gap-2" aria-live="polite">
        {ORDER_STATUSES.map((status, index) => (
          <li
            key={status}
            className="flex flex-col gap-2 text-center text-sm"
            aria-current={index === reached ? "step" : undefined}
          >
            <span
              className={cn(
                "h-2 rounded-full",
                index <= reached ? "bg-primary" : "bg-muted",
              )}
            />
            <span
              className={cn(
                index === reached ? "font-semibold" : "text-muted-foreground",
              )}
            >
              {t(`pages.order.status.${status}`)}
            </span>
          </li>
        ))}
      </ol>
      <ul className="flex flex-col gap-1 rounded-xl border p-4">
        {data.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-3">
            <span>{t("pages.queue.item", item)}</span>
            <span>{formatPrice(item.priceCents * item.quantity)}</span>
          </li>
        ))}
        <li className="flex justify-between gap-3 border-t pt-2 font-semibold">
          <Typography text="pages.order.total" />
          <span>{formatPrice(data.totalCents)}</span>
        </li>
      </ul>
      <div className="text-center text-sm text-muted-foreground">
        {t("pages.order.pickup", { ticket: data.ticketCode })}
      </div>
    </div>
  );
}
