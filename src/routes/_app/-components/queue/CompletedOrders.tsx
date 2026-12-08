import { useQuery } from "@tanstack/react-query";
import dayjs from "dayjs";
import { Undo2 } from "lucide-react";

import { IconButton } from "@/components/custom/button/IconButton";
import { LoadError } from "@/components/custom/LoadError";
import { DataTable } from "@/components/tanstack/table/DataTable";
import { DataTableSkeleton } from "@/components/tanstack/table/DataTableSkeleton";
import { formatPrice } from "@/helper/formatPrice";
import { TanstackTable } from "@/helper/tanstack/tanstackTable";
import { useTRPC } from "@/helper/trpc";
import { useTranslation } from "@/i18n/hooks";
import type { Order } from "@/routes/_app/-components/queue/OrderCard";

const columnHelper = TanstackTable.createColumnHelper<Order>();

/** Columns a phone has no room for */
const WIDE_ONLY = {
  className: "hidden md:table-cell",
  columnClassName: "hidden md:table-cell",
};

type Props = {
  standId: number;
  /** Puts an order back to waiting, to fix a mistake */
  onReopen: (orderId: number) => void;
};

/** Every order a stand has handed over, newest first */
export function CompletedOrders(props: Props) {
  const { standId, onReopen } = props;

  const { t } = useTranslation();
  const trpc = useTRPC();
  const orders = useQuery(
    trpc.orders.list.queryOptions(
      { standId, status: "completed" },
      { staleTime: 0 },
    ),
  );

  if (orders.isPending) return <DataTableSkeleton />;
  if (!orders.data) {
    return (
      <LoadError
        text="pages.queue.load_error"
        onRetry={() => void orders.refetch()}
      />
    );
  }

  const columns = [
    columnHelper.accessor("id", {
      header: t("pages.queue.completed.columns.order"),
      cell: ({ getValue }) => `#${getValue()}`,
    }),
    columnHelper.accessor("customerName", {
      header: t("pages.queue.completed.columns.customer"),
    }),
    columnHelper.accessor(
      (order) =>
        order.items.map((item) => t("pages.queue.item", item)).join(", "),
      {
        id: "items",
        header: t("pages.queue.completed.columns.items"),
        meta: WIDE_ONLY,
      },
    ),
    columnHelper.accessor("totalCents", {
      header: t("pages.queue.completed.columns.total"),
      meta: WIDE_ONLY,
      cell: ({ getValue }) => formatPrice(getValue()),
    }),
    columnHelper.accessor("createdAt", {
      header: t("pages.queue.completed.columns.placed"),
      cell: ({ getValue }) => dayjs(getValue()).format("MMM D, h:mm A"),
    }),
    columnHelper.display({
      id: "actions",
      meta: { className: "ps-0", columnClassName: "ps-0" },
      header: () => (
        <span className="sr-only">
          {t("pages.queue.completed.columns.actions")}
        </span>
      ),
      cell: ({ row }) => (
        <IconButton
          icon={Undo2}
          label="pages.queue.back.ready"
          onClick={() => onReopen(row.original.id)}
        />
      ),
    }),
  ];

  return (
    <DataTable
      columns={columns}
      data={orders.data}
      emptyText="pages.queue.completed.empty"
      // Kept out of the URL, where the admin's stands table has its own state
      features={{
        download: false,
        visibility: false,
        tableSearchParams: false,
      }}
    />
  );
}
