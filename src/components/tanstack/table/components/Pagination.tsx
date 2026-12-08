import type { RowData, Table } from "@tanstack/react-table";
import { Subscribe } from "@tanstack/react-table";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

import { Button } from "@/components/shadcn/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/ui/select";
import type { DataTableFeatures } from "@/helper/tanstack/tanstackTable";
import { useTranslation } from "@/i18n/hooks";

type Props<TData extends RowData> = {
  table: Table<DataTableFeatures, TData>;
  /** The page sizes the user can pick from */
  pageSizeOptions: number[];
};

export function Pagination<TData extends RowData>(props: Props<TData>) {
  const { table, pageSizeOptions } = props;

  const { t } = useTranslation();

  const items = pageSizeOptions.map((size) => ({
    value: String(size),
    label: String(size),
  }));

  // Builder reads are hidden from the React Compiler, so subscribe to the
  // pagination state to keep the page count and buttons current.
  return (
    <Subscribe source={table.store} selector={(state) => state.pagination}>
      {(pagination) => {
        const pageCount = Math.max(1, table.getPageCount());

        return (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 text-xs">
              <p className="text-nowrap">
                {t("components.table.pagination.rows_per_page")}
              </p>
              <Select
                name="page_size"
                value={String(pagination.pageSize)}
                items={items}
                onValueChange={(value) => {
                  if (value === null) return;

                  table.setPageSize(Number(value));
                }}
              >
                <SelectTrigger size="sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {items.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <p className="text-xs text-nowrap">
                {t("components.table.pagination.page_of", {
                  page: pagination.pageIndex + 1,
                  total: pageCount,
                })}
              </p>
              <Button
                variant="outline"
                size="icon"
                className="size-8"
                aria-label={t("components.table.pagination.first_page")}
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.firstPage()}
              >
                <ChevronsLeft className="rtl:rotate-180" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="size-8"
                aria-label={t("components.table.pagination.previous_page")}
                disabled={!table.getCanPreviousPage()}
                onClick={() => table.previousPage()}
              >
                <ChevronLeft className="rtl:rotate-180" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="size-8"
                aria-label={t("components.table.pagination.next_page")}
                disabled={!table.getCanNextPage()}
                onClick={() => table.nextPage()}
              >
                <ChevronRight className="rtl:rotate-180" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="size-8"
                aria-label={t("components.table.pagination.last_page")}
                disabled={!table.getCanLastPage()}
                onClick={() => table.lastPage()}
              >
                <ChevronsRight className="rtl:rotate-180" />
              </Button>
            </div>
          </div>
        );
      }}
    </Subscribe>
  );
}
