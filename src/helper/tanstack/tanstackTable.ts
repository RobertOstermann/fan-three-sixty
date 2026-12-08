import { rankItem } from "@tanstack/match-sorter-utils";
import type {
  ColumnDef,
  ColumnVisibilityState,
  FilterFn,
  RowData,
} from "@tanstack/react-table";
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_arrIncludes,
  filterFn_equals,
  filterFn_includesString,
  filterFn_inDateRange,
  filterFn_inNumberRange,
  filterFn_weakEquals,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
} from "@tanstack/react-table";

/** For columns a phone has no room for */
export const WIDE_ONLY_META = {
  className: "hidden md:table-cell",
  columnClassName: "hidden md:table-cell",
};

/** For a row's buttons: no start padding, so the table fits a phone */
export const ACTIONS_META = {
  className: "ps-0",
  columnClassName: "ps-0",
  titleHidden: true,
};

const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * The global filter used by `DataTable`. It ranks each cell with
 * `match-sorter`, and supports scoping the search to a column with
 * `column="value"`.
 */
const fuzzyFilter: FilterFn<any, any> = (row, columnId, value, addMeta) => {
  if (typeof columnId === "string" && typeof value === "string") {
    // Search for specific column: column=""
    const valueLowercase = value.toLocaleLowerCase();
    const columnLowercase = escapeRegExp(columnId.toLocaleLowerCase());

    // Anchored, so `name="x"` doesn't also scope `first_name`
    const regex = new RegExp(`(?:^|\\s)${columnLowercase}=["']?([^"']*)["']?`);
    const match = regex.exec(valueLowercase) ?? [];
    if (match.length > 1) {
      value = match[1];
    }
  }
  // Rank the item
  const itemRank = rankItem(row.getValue(columnId), value);

  // Store the itemRank info
  addMeta?.({ itemRank });

  // Return if the item should be filtered in/out
  return itemRank.passed;
};

/**
 * The TanStack Table features registered for every `DataTable`.
 *
 * Table v9 only exposes the APIs of registered features. The `filterFns` and
 * `sortFns` are the built-ins `"auto"` can resolve to, so columns without an
 * explicit `filterFn`/`sortFn` keep their v8 behavior.
 *
 * Pagination is registered for every table, but `DataTable` sets
 * `manualPagination` when its `pagination` feature is off, so those tables
 * still render every row.
 */
export const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  columnVisibilityFeature,
  rowSortingFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: {
    arrIncludes: filterFn_arrIncludes,
    equals: filterFn_equals,
    fuzzy: fuzzyFilter,
    inDateRange: filterFn_inDateRange,
    includesString: filterFn_includesString,
    inNumberRange: filterFn_inNumberRange,
    weakEquals: filterFn_weakEquals,
  },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
    basic: sortFn_basic,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
});

/** The feature set of every `DataTable`. */
export type DataTableFeatures = typeof dataTableFeatures;

/** A column definition for a `DataTable`. */
export type DataTableColumnDef<TData extends RowData> = ColumnDef<
  DataTableFeatures,
  TData,
  any
>;

/** The page sizes a `DataTable` offers */
export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

/** The page size a `DataTable` starts with */
export const DEFAULT_PAGE_SIZE = 25;

export class TanstackTable {
  /**
   * Creates a column helper for a `DataTable`.
   *
   * @example
   *   const columnHelper = TanstackTable.createColumnHelper<User>();
   */
  static createColumnHelper<TData extends RowData>() {
    return createColumnHelper<DataTableFeatures, TData>();
  }

  /**
   * Retrieve a list of column ids for columns that are always hidden
   *
   * @param columns - The columns of the table
   *
   * @returns An object of column ids for columns with the meta property `hide:
   *   true`
   */
  static getHiddenColumnIds<TData extends RowData>(
    columns: DataTableColumnDef<TData>[],
  ) {
    return columns
      .filter((column) => column.meta?.hide)
      .map((column) => {
        return (
          column.id ??
          (typeof column.header === "string" ? column.header : undefined)
        );
      })
      .filter(Boolean)
      .reduce<ColumnVisibilityState>((visibleColumns, columnId) => {
        visibleColumns[String(columnId)] = false;

        return visibleColumns;
      }, {});
  }
}
