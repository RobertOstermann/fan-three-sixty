import type React from "react";
import type { RowData } from "@tanstack/react-table";

import { Card, CardContent } from "@/components/shadcn/ui/card";
import { DataTableRows } from "@/components/tanstack/table/components/DataTableRows";
import { DataTableToolbar } from "@/components/tanstack/table/components/DataTableToolbar";
import { Pagination } from "@/components/tanstack/table/components/Pagination";
import type { DataTableFeatureOptions } from "@/components/tanstack/table/useDataTableState";
import { useDataTableState } from "@/components/tanstack/table/useDataTableState";
import type { DataTableColumnDef } from "@/helper/tanstack/tanstackTable";
import { PAGE_SIZE_OPTIONS } from "@/helper/tanstack/tanstackTable";
import type { TranslationKey } from "@/i18n/constants";

type DataTableProps<TData extends RowData> = {
  columns: DataTableColumnDef<TData>[];
  data: TData[];
  /** Controls beside the search, such as an add button */
  toolbar?: React.ReactNode;
  features?: DataTableFeatureOptions;
  /** Shown when there is no data at all, rather than no search results */
  emptyText?: TranslationKey;
};

export function DataTable<TData extends RowData>({
  columns,
  data,
  toolbar,
  features = {},
  emptyText,
}: DataTableProps<TData>) {
  const { table, isPaginated, ...state } = useDataTableState({
    columns,
    data,
    features,
  });
  const { filter, rowCount } = state.features;

  return (
    <Card className="gap-2">
      <CardContent className="flex flex-col gap-4">
        <DataTableToolbar
          table={table}
          filter={filter}
          rowCount={
            rowCount ? table.getFilteredRowModel().rows.length : undefined
          }
        >
          {toolbar}
        </DataTableToolbar>
        <Card className="m-0 w-full overflow-hidden rounded-sm p-0">
          <CardContent className="m-0 max-h-(--table-height) overflow-auto rounded-[inherit] p-0">
            <DataTableRows
              table={table}
              emptyText={data.length ? undefined : emptyText}
            />
          </CardContent>
        </Card>
        {isPaginated && (
          <Pagination table={table} pageSizeOptions={PAGE_SIZE_OPTIONS} />
        )}
      </CardContent>
    </Card>
  );
}
