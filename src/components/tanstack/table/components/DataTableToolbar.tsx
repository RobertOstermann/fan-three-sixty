import type React from "react";
import type { ReactTable, RowData } from "@tanstack/react-table";

import { DebouncedInput } from "@/components/custom/DebouncedInput";
import { ColumnVisibility } from "@/components/tanstack/table/components/ColumnVisibility";
import { DownloadData } from "@/components/tanstack/table/components/DownloadData";
import { FilterMultiSelect } from "@/components/tanstack/table/filters/FilterMultiSelect";
import { FilterSelect } from "@/components/tanstack/table/filters/FilterSelect";
import type { DataTableFeatures } from "@/helper/tanstack/tanstackTable";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

type Props<TData extends RowData> = {
  /**
   * The table from `useDataTableState`. It's a new object on every state
   * change, which is what re-renders the toolbar under the React Compiler.
   */
  table: ReactTable<DataTableFeatures, TData>;
  /** The search placeholder, or `false` for no search */
  filter: TranslationKey | false;
  /** The download file name, or `false` for no download */
  download: string | false;
  visibility: boolean;
  /** The row count to show, or `undefined` to hide it */
  rowCount: number | undefined;
  /** Shown after the row count. Defaults to "Rows" */
  rowCountLabel?: TranslationKey;
  /** Controls beside the search */
  children?: React.ReactNode;
};

/**
 * The controls above a `DataTable`: the search, the caller's controls, column
 * visibility, the download, the row count, and a row of column filters sorted
 * by their `order`.
 */
export function DataTableToolbar<TData extends RowData>(props: Props<TData>) {
  const {
    table,
    filter,
    download,
    visibility,
    rowCount,
    rowCountLabel = "components.table.rows",
    children,
  } = props;

  const { t } = useTranslation();

  const sortedFilters = table
    .getAllColumns()
    .filter((column) => column.columnDef.meta?.filter)
    .sort((x, y) => {
      const filterX = x.columnDef.meta?.filter;
      const filterY = y.columnDef.meta?.filter;

      if (filterX?.order === undefined) return 1;
      if (filterY?.order === undefined) return -1;

      return filterX.order - filterY.order;
    });

  const showFeatureSection =
    filter || visibility || download || rowCount !== undefined;

  return (
    <>
      {showFeatureSection ? (
        <div className="flex w-full flex-wrap items-center gap-4 sm:flex-nowrap">
          <div className="flex w-full flex-wrap items-center gap-4">
            {filter && (
              <DebouncedInput
                name="filter"
                placeholder={t(filter)}
                value={table.state.globalFilter ?? ""}
                onChange={(value) => table.setGlobalFilter(value)}
                className="max-w-sm"
              />
            )}
            {children}
          </div>
          <div className="flex items-center gap-2">
            {visibility && <ColumnVisibility table={table} />}
            {download && <DownloadData table={table} filename={download} />}
            {rowCount !== undefined && (
              <p className="text-xs text-nowrap">
                {rowCount} {t(rowCountLabel)}
              </p>
            )}
          </div>
        </div>
      ) : undefined}
      {sortedFilters.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {sortedFilters.map((column) => {
            const filter = column.columnDef.meta?.filter;

            if (!filter) return;

            switch (filter.variant) {
              case "select":
                return (
                  <FilterSelect
                    key={column.id}
                    column={column}
                    filter={filter}
                  />
                );
              case "multiselect":
                return (
                  <FilterMultiSelect
                    key={column.id}
                    column={column}
                    filter={filter}
                  />
                );
            }
          })}
        </div>
      ) : undefined}
    </>
  );
}
