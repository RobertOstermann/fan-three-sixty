import React from "react";
import type {
  RowData,
  Table as TanstackTableInstance,
} from "@tanstack/react-table";
import { flexRender } from "@tanstack/react-table";
import { cn } from "cn";
import { SearchX } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/shadcn/ui/table";
import { ColumnHeader } from "@/components/tanstack/table/components/ColumnHeader";
import type {
  DataTableFeatures,
  DataTableRow,
} from "@/helper/tanstack/tanstackTable";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

type Props<TData extends RowData> = {
  /**
   * The table from `useDataTableState`. It's a new object on every state
   * change, which is what re-renders the rows under the React Compiler.
   */
  table: TanstackTableInstance<DataTableFeatures, TData>;
  /** Replaces "No results", for a table with no data at all */
  emptyText?: TranslationKey;
  /** Renders an expanded row's content */
  expandedRow?: (row: DataTableRow<TData>) => React.ReactElement;
  /** Called with the row the pointer or focus enters, and `undefined` on leave */
  onRowHover?: (row: TData | undefined) => void;
  /** Returns whether a row is highlighted */
  isRowHighlighted?: (row: TData) => boolean;
};

/**
 * The `<table>` of a `DataTable`: the sticky column headers, the rows with
 * their expanded content, and the empty state.
 */
export function DataTableRows<TData extends RowData>(props: Props<TData>) {
  const { table, emptyText, expandedRow, onRowHover, isRowHighlighted } = props;

  const { t } = useTranslation();

  const rows = table.getRowModel().rows;
  const columnCount = table.getVisibleLeafColumns().length;

  return (
    <Table className="relative">
      <TableHeader className="sticky top-0 z-50 bg-muted">
        {table.getHeaderGroups().map((headerGroup) => (
          <TableRow key={headerGroup.id} className="justify-center">
            {headerGroup.headers.length === 0 ? (
              <TableHead>
                <p className="text-center text-lg">
                  {t("components.table.column.no_columns")}
                </p>
              </TableHead>
            ) : undefined}
            {headerGroup.headers.map((header) => {
              const meta = header.column.columnDef.meta;

              return (
                <TableHead
                  key={header.id}
                  className={cn(
                    header.column.getCanSort() ? "cursor-pointer" : undefined,
                    meta?.className,
                  )}
                >
                  <ColumnHeader header={header} />
                </TableHead>
              );
            })}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {rows.length ? (
          rows.map((row) => (
            <React.Fragment key={row.id}>
              <TableRow
                className={cn(isRowHighlighted?.(row.original) && "bg-muted")}
                onMouseEnter={onRowHover && (() => onRowHover(row.original))}
                onMouseLeave={onRowHover && (() => onRowHover(undefined))}
                onFocus={onRowHover && (() => onRowHover(row.original))}
                onBlur={onRowHover && (() => onRowHover(undefined))}
              >
                {row.getVisibleCells().map((cell) => (
                  <TableCell
                    key={cell.id}
                    className={cn(
                      "whitespace-normal",
                      cell.column.columnDef.meta?.columnClassName,
                    )}
                  >
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
              </TableRow>
              {row.getIsExpanded() && expandedRow && (
                <TableRow>
                  <TableCell
                    colSpan={row.getVisibleCells().length}
                    className="bg-accent"
                  >
                    {expandedRow(row)}
                  </TableCell>
                </TableRow>
              )}
            </React.Fragment>
          ))
        ) : (
          <TableRow>
            <TableCell colSpan={columnCount} className="h-24">
              <div className="flex size-full flex-col items-center justify-center gap-4 text-muted-foreground">
                <SearchX />
                {t(emptyText ?? "components.table.no_results")}
              </div>
            </TableCell>
          </TableRow>
        )}
      </TableBody>
    </Table>
  );
}
