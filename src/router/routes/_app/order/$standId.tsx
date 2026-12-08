import { useQuery } from "@tanstack/react-query";
import { createFileRoute, notFound } from "@tanstack/react-router";
import { z } from "zod";

import { NotFoundComponent } from "@/router/components/NotFoundComponent";
import { CheckoutForm } from "@/router/routes/_app/order/-components/CheckoutForm";
import { requirePage } from "@/router/utils/requireRole";
import { pageHead } from "@/router/utils/seo";

import { FormSheet } from "@/components/custom/dialog/FormSheet";
import { FoodImage } from "@/components/custom/FoodImage";
import { LoadError } from "@/components/custom/LoadError";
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
import { useTRPC } from "@/helper/trpc";
import { useLastDefined } from "@/helper/useLastDefined";
import { tKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";
import { idParamSchema } from "@/server/ids";
import { MAX_QUANTITY, quantitySchema } from "@/server/orders/orderSchema";
import { totalCents } from "@/server/orders/orderTotal";

/** The cart lives in the URL, so it survives a reload */
const searchSchema = z.object({
  /** Quantity by menu item id */
  cart: z.record(z.string(), quantitySchema).optional().catch(undefined),
  checkout: z.boolean().optional().catch(undefined),
});

export const Route = createFileRoute("/_app/order/$standId")({
  params: {
    parse: ({ standId }) => ({
      standId: idParamSchema.parse(standId),
    }),
  },
  validateSearch: searchSchema,
  beforeLoad: ({ context, params }) => {
    requirePage(context.viewer, "/order");
    if (!params.standId) throw notFound();
  },
  head: pageHead("components.nav.order"),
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

  // Kept while the checkout animates closed after the cart empties
  const shownLines =
    useLastDefined(
      lines.length ? lines : undefined,
      (a, b) => JSON.stringify(a) === JSON.stringify(b),
    ) ?? [];

  if (menu.isPending) return <Skeleton className="h-60 w-full" />;
  // Closed, deleted, or never existed
  if (menu.error?.data?.code === "NOT_FOUND") return <NotFoundComponent />;
  if (!menu.data) return <LoadError onRetry={() => void menu.refetch()} />;

  const count = lines.reduce((sum, line) => sum + line.quantity, 0);
  const total = totalCents(lines);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4">
      <PageHeader
        breadcrumb={
          <Breadcrumb label="components.breadcrumb.label">
            <BreadcrumbLink key="order" to="/order">
              <Typography text="components.breadcrumb.stands" />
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
