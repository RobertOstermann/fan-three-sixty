import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import dayjs from "dayjs";
import { ChevronRight, Store } from "lucide-react";

import { CurrentOrderCard } from "@/router/routes/_user/order/-components/CurrentOrderCard";
import { requirePage } from "@/router/utils/requireRole";
import { pageHead } from "@/router/utils/seo";

import { LoadError } from "@/components/custom/LoadError";
import { PageHeader } from "@/components/custom/PageHeader";
import { RefreshButton } from "@/components/custom/RefreshButton";
import { Typography } from "@/components/custom/Typography";
import { Card, CardContent } from "@/components/shadcn/ui/card";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { formatPrice } from "@/helper/formatPrice";
import { useTRPC } from "@/helper/trpc";

export const Route = createFileRoute("/_user/order/")({
  beforeLoad: ({ context }) => requirePage(context.viewer, "/order"),
  head: pageHead("components.nav.order"),
  component: OrderPage,
});

function OrderPage() {
  const trpc = useTRPC();
  const stands = useQuery(
    trpc.customer.stands.queryOptions(undefined, { staleTime: 0 }),
  );
  const orders = useQuery(
    trpc.customer.orders.queryOptions(undefined, { staleTime: 0 }),
  );

  const current =
    orders.data?.filter((order) => order.status !== "completed") ?? [];
  const past =
    orders.data?.filter((order) => order.status === "completed") ?? [];

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <PageHeader
        title={<Typography text="pages.order.title" />}
        subtitle={<Typography text="pages.order.description" />}
      />
      {orders.isError && !orders.data && (
        <LoadError onRetry={() => void orders.refetch()} />
      )}
      {current.length > 0 && (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-3">
            <Typography
              as="h2"
              className="text-xl font-semibold"
              text="pages.order.current_orders"
            />
            <RefreshButton
              isFetching={orders.isFetching}
              refetch={orders.refetch}
            />
          </div>
          <ul className="flex flex-col gap-3">
            {current.map((order) => (
              <li key={order.id}>
                <CurrentOrderCard order={order} />
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="flex flex-col gap-3">
        <Typography
          as="h2"
          className="text-xl font-semibold"
          text="pages.order.stands"
        />
        {stands.isPending ? (
          <Skeleton className="h-40 w-full" />
        ) : !stands.data ? (
          <LoadError onRetry={() => void stands.refetch()} />
        ) : stands.data.length === 0 ? (
          <Typography
            className="py-8 text-center text-muted-foreground"
            text="pages.order.no_stands"
          />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {stands.data.map((stand) => (
              <li key={stand.id}>
                <Link to="/order/$standId" params={{ standId: stand.id }}>
                  <Card className="hover:bg-muted/60">
                    <CardContent className="flex items-center gap-3">
                      <Store aria-hidden className="text-cherry-500" />
                      <span className="min-w-0 flex-1 truncate font-medium">
                        {stand.name}
                      </span>
                      <ChevronRight aria-hidden className="rtl:rotate-180" />
                    </CardContent>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      {past.length > 0 && (
        <section className="flex flex-col gap-3">
          <Typography
            as="h2"
            className="text-xl font-semibold"
            text="pages.order.past_orders"
          />
          <ul className="flex flex-col divide-y overflow-hidden rounded-2xl border">
            {past.map((order) => (
              <li key={order.id}>
                <Link
                  to="/order/status/$orderId"
                  params={{ orderId: order.id }}
                  className="flex items-center justify-between gap-3 p-3 hover:bg-muted/60"
                >
                  <span className="flex min-w-0 flex-col">
                    <span className="truncate font-medium">
                      {order.standName}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      <Typography
                        text="pages.order.summary"
                        textOptions={{
                          id: order.id,
                          total: formatPrice(order.totalCents),
                        }}
                      />
                      {" · "}
                      {dayjs(order.createdAt).format("MMM D")}
                    </span>
                  </span>
                  <ChevronRight
                    aria-hidden
                    className="shrink-0 rtl:rotate-180"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
