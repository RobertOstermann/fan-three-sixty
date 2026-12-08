import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod";

import { FormSheet } from "@/components/custom/dialog/FormSheet";
import { FoodImage } from "@/components/custom/FoodImage";
import { NotFound } from "@/components/custom/NotFound";
import {
  Breadcrumb,
  BreadcrumbLink,
  BreadcrumbPage,
  PageHeader,
} from "@/components/custom/PageHeader";
import { QuantityStepper } from "@/components/custom/QuantityStepper";
import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import { Skeleton } from "@/components/shadcn/ui/skeleton";
import { formatPrice } from "@/helper/formatPrice";
import { requirePage } from "@/helper/requireRole";
import { useTRPC } from "@/helper/trpc";
import { tKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";
import { CheckoutForm } from "@/routes/_app/order/-components/CheckoutForm";
import { LoadError } from "@/routes/_app/order/-components/LoadError";
import { MAX_QUANTITY } from "@/server/orders/orderSchema";

/** The cart lives in the URL, so it survives a reload */
const searchSchema = z.object({
  /** Quantity by menu item id */
  cart: z
    .record(z.string(), z.number().int().min(1).max(MAX_QUANTITY))
    .optional()
    .catch(undefined),
  checkout: z.boolean().optional().catch(undefined),
});

export const Route = createFileRoute("/_app/order/$standId")({
  params: {
    parse: ({ standId }) => ({
      standId: z.coerce.number().int().positive().catch(0).parse(standId),
    }),
  },
  validateSearch: searchSchema,
  beforeLoad: ({ context, params }) => {
    requirePage(context.viewer, "/order");
    if (!params.standId) throw notFound();
  },
  component: StandMenuPage,
});

function StandMenuPage() {
  const { standId } = Route.useParams();
  const search = Route.useSearch();
  const cart: Record<string, number> = search.cart ?? {};
  const checkout = search.checkout ?? false;
  const navigate = Route.useNavigate();
  const trpc = useTRPC();
  const { t } = useTranslation();
  const menu = useQuery(
    trpc.customer.menu.queryOptions({ standId }, { staleTime: 0 }),
  );

  const setQuantity = (itemId: number, quantity: number) => {
    const next: Record<string, number> = { ...cart, [itemId]: quantity };
    if (!quantity) delete next[itemId];

    void navigate({
      search: (previous) => ({ ...previous, cart: next }),
      replace: true,
      resetScroll: false,
    });
  };
  const setCheckout = (open: boolean) =>
    void navigate({
      search: (previous) => ({ ...previous, checkout: open || undefined }),
      resetScroll: false,
    });

  // Items removed from the menu drop out of the cart
  const lines =
    menu.data?.items.flatMap((item) => {
      const quantity = cart[item.id];

      return quantity
        ? [
            {
              itemId: item.id,
              name: item.name,
              priceCents: item.priceCents,
              quantity,
            },
          ]
        : [];
    }) ?? [];

  // Remembered, so the sheet keeps its content while it animates closed
  const [shownLines, setShownLines] = useState(lines);
  if (lines.length && JSON.stringify(lines) !== JSON.stringify(shownLines)) {
    setShownLines(lines);
  }

  if (menu.isPending) return <Skeleton className="h-60 w-full" />;
  // Closed, deleted, or never existed
  if (menu.error?.data?.code === "NOT_FOUND") return <NotFound />;
  if (menu.isError) return <LoadError onRetry={() => void menu.refetch()} />;

  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = lines.reduce(
    (sum, line) => sum + line.priceCents * line.quantity,
    0,
  );

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4">
      <PageHeader
        breadcrumb={
          <Breadcrumb label="pages.manage.breadcrumb">
            <BreadcrumbLink key="order" to="/order">
              <Typography text="pages.manage.back" />
            </BreadcrumbLink>
            <BreadcrumbPage key="stand">{menu.data.name}</BreadcrumbPage>
          </Breadcrumb>
        }
        title={menu.data.name}
      />
      {menu.data.items.length === 0 ? (
        <Typography
          className="py-8 text-center text-muted-foreground"
          text="pages.order.empty_menu"
        />
      ) : (
        <ul className="flex flex-col divide-y rounded-xl border">
          {menu.data.items.map((item) => {
            const quantity = cart[item.id] ?? 0;

            return (
              <li key={item.id} className="flex items-center gap-3 p-3">
                <FoodImage image={item.image} />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-medium">{item.name}</span>
                  <span className="text-sm text-muted-foreground">
                    {formatPrice(item.priceCents)}
                  </span>
                </span>
                <QuantityStepper
                  value={quantity}
                  max={MAX_QUANTITY}
                  name={item.name}
                  onChange={(value) => setQuantity(item.id, value)}
                />
              </li>
            );
          })}
        </ul>
      )}
      {count > 0 && (
        <Button
          size="lg"
          className="sticky bottom-0 mt-auto shadow-lg"
          onClick={() => setCheckout(true)}
        >
          {t("pages.order.view_order", { count, total: formatPrice(total) })}
        </Button>
      )}
      <FormSheet
        open={checkout && lines.length > 0}
        onOpenChange={setCheckout}
        title={tKey("pages.order.checkout.title")}
      >
        {(handlers) => (
          <CheckoutForm standId={standId} lines={shownLines} {...handlers} />
        )}
      </FormSheet>
    </div>
  );
}
