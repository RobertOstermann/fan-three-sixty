import type React from "react";
import type { RowData, TableMeta } from "@tanstack/react-table";
import { cn } from "cn";

import type { DataCardHeaderOptions } from "@/components/custom/DataCardHeader";
import { DataCardHeader } from "@/components/custom/DataCardHeader";
import { Card, CardContent } from "@/components/shadcn/ui/card";
import { DataTableRows } from "@/components/tanstack/table/components/DataTableRows";
import { DataTableToolbar } from "@/components/tanstack/table/components/DataTableToolbar";
import { Pagination } from "@/components/tanstack/table/components/Pagination";
import type { DataTableFeatureOptions } from "@/components/tanstack/table/useDataTableState";
import { useDataTableState } from "@/components/tanstack/table/useDataTableState";
import type {
  DataTableColumnDef,
  DataTableFeatures,
} from "@/helper/tanstack/tanstackTable";
import type { TranslationKey } from "@/i18n/constants";

type DataTableProps<TData extends RowData> = {
  columns: DataTableColumnDef<TData>[];
  data: TData[];
  /** The card header, centered. Leave it out for no title row */
  header?: DataCardHeaderOptions;
  /** Controls beside the search, such as an add button */
  toolbar?: React.ReactNode;
  features?: DataTableFeatureOptions<TData> | false;
  /** Shown when there is no data at all, rather than no search results */
  emptyText?: TranslationKey;
  meta?: TableMeta<DataTableFeatures, TData>;
  /**
   * Called with a row's data when the pointer enters it or focus moves into it,
   * and with `undefined` when it leaves, e.g. to highlight the row's series in
   * a chart
   */
  onRowHover?: (row: TData | undefined) => void;
  /**
   * Returns whether a row is highlighted, e.g. while its chart series is
   * hovered
   */
  isRowHighlighted?: (row: TData) => boolean;
  /**
   * Classes for the area the rows scroll in, e.g. `max-h-72` to make it shorter
   * than the default `--table-height`
   */
  scrollAreaClassName?: string;
};

export function DataTable<TData extends RowData>({
  columns,
  data,
  header,
  toolbar,
  features = {},
  emptyText,
  meta,
  onRowHover,
  isRowHighlighted,
  scrollAreaClassName,
}: DataTableProps<TData>) {
  const state = useDataTableState({ columns, data, features, meta });
  const { table, isPaginated, pageSizeOptions } = state;
  const { download, expandedRow, filter, manual, rowCount, visibility } =
    state.features;

  return (
    <Card className="gap-2">
      {header && <DataCardHeader header={header} align="center" />}
      <CardContent className="flex flex-col gap-4">
        <DataTableToolbar
          table={table}
          filter={filter}
          download={download}
          visibility={visibility}
          rowCount={
            rowCount
              ? (manual?.rowCount ?? table.getFilteredRowModel().rows.length)
              : undefined
          }
          rowCountLabel={manual?.rowCountLabel}
        >
          {toolbar}
        </DataTableToolbar>
        <Card className="m-0 w-full overflow-hidden rounded-sm p-0">
          <CardContent
            className={cn(
              "m-0 max-h-(--table-height) overflow-auto rounded-[inherit] p-0",
              scrollAreaClassName,
            )}
          >
            <DataTableRows
              table={table}
              emptyText={data.length ? undefined : emptyText}
              expandedRow={expandedRow}
              onRowHover={onRowHover}
              isRowHighlighted={isRowHighlighted}
            />
          </CardContent>
        </Card>
        {isPaginated && (
          <Pagination table={table} pageSizeOptions={pageSizeOptions} />
        )}
      </CardContent>
    </Card>
  );
}
