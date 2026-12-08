import { rankItem } from "@tanstack/match-sorter-utils";
import type {
  ColumnDef,
  ColumnFiltersState,
  ColumnVisibilityState,
  FilterFn,
  Row,
  RowData,
  Table,
} from "@tanstack/react-table";
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  constructSortFn,
  createColumnHelper,
  createExpandedRowModel,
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
  rowExpandingFeature,
  rowPaginationFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  sortFn_datetime,
  sortFn_text,
  tableFeatures,
} from "@tanstack/react-table";
import dayjs from "dayjs";
import {
  decodeColumnFilters,
  decodeGlobalFilter,
  decodePagination,
} from "tanstack-table-search-params/encoder-decoder";

import type { FieldItem } from "@/components/tanstack/form/utilities/fieldItems";
import { downloadBlob } from "@/helper/file/download";
import type { FilterOption } from "@/types/global/tanstack";

const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Characters that make a spreadsheet run a cell as a formula */
const FORMULA_PREFIX = /^[=+\-@\t\r]/;

/**
 * Formats one CSV field: quoted, with quotes doubled, and prefixed with `'`
 * when a text value would run as a formula in a spreadsheet (CSV injection).
 * Objects are written as JSON rather than `[object Object]`.
 */
function toCsvField(value: unknown) {
  const text =
    value === null || value === undefined
      ? ""
      : typeof value === "object"
        ? value instanceof Date
          ? value.toISOString()
          : JSON.stringify(value)
        : String(value);
  // Numbers stay as they are, so negative amounts still read as numbers
  const safe =
    typeof value === "string" && FORMULA_PREFIX.test(text) ? `'${text}` : text;

  return `"${safe.replaceAll('"', '""')}"`;
}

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
 * Sorts date strings (ISO dates or timestamps) by time. The built-in `datetime`
 * only handles `Date` objects. Empty values sort first in ascending order.
 */
const sortFnDateString = constructSortFn({
  resolveDataValue: (value: unknown) =>
    typeof value === "string" && value
      ? dayjs(value).valueOf()
      : Number.NEGATIVE_INFINITY,
  sort: (a: number, b: number) => (a > b ? 1 : a < b ? -1 : 0),
});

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
  rowExpandingFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  expandedRowModel: createExpandedRowModel(),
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
    dateString: sortFnDateString,
    datetime: sortFn_datetime,
    text: sortFn_text,
  },
});

/** The feature set of every `DataTable`. */
export type DataTableFeatures = typeof dataTableFeatures;

/** A row of a `DataTable`. Use it to type custom `filterFn`s. */
export type DataTableRow<TData extends RowData> = Row<DataTableFeatures, TData>;

/** A column definition for a `DataTable`. */
export type DataTableColumnDef<TData extends RowData> = ColumnDef<
  DataTableFeatures,
  TData,
  any
>;

const DEFAULT_PAGE_SIZE = 25;
const DEFAULT_PAGE_SIZE_OPTIONS = [10, 25, 50, 100];

/** The page sizes of a paginated `DataTable` */
export type DataTablePaginationOptions = {
  /**
   * The rows per page. Defaults to 25, or the first of `pageSizeOptions` when
   * it doesn't include 25
   */
  pageSize?: number;
  /** The page sizes the user can pick from. Defaults to `[10, 25, 50, 100]` */
  pageSizeOptions?: number[];
};

/**
 * Fills in the defaults of a `DataTable`'s pagination options.
 *
 * @param options - The table's pagination options.
 *
 * @returns The page sizes offered and the one a table starts with.
 */
export function resolveDataTablePagination(
  options: DataTablePaginationOptions = {},
) {
  const pageSizeOptions = options.pageSizeOptions?.length
    ? options.pageSizeOptions
    : DEFAULT_PAGE_SIZE_OPTIONS;
  const defaultPageSize =
    options.pageSize ||
    (pageSizeOptions.includes(DEFAULT_PAGE_SIZE)
      ? DEFAULT_PAGE_SIZE
      : pageSizeOptions[0]) ||
    DEFAULT_PAGE_SIZE;

  return { pageSizeOptions, defaultPageSize };
}

/** A search param as `tanstack-table-search-params` decodes it */
const toQueryValue = (value: unknown) =>
  typeof value === "number" || typeof value === "boolean"
    ? String(value)
    : typeof value === "string" ||
        (Array.isArray(value) &&
          value.every((item) => typeof item === "string"))
      ? value
      : undefined;

export class TanstackTable {
  /**
   * Reads a `DataTable`'s search, filters, and page from the URL search params,
   * as the table itself decodes them. A table with `features.manual` uses this
   * to fetch the rows the server should return.
   *
   * @param search - The route's search params.
   * @param pagination - The same pagination options the table is given.
   *
   * @returns The global filter, the column filters, and the page.
   */
  static decodeSearchParams(
    search: Record<string, unknown>,
    pagination?: DataTablePaginationOptions,
  ) {
    const { pageSizeOptions, defaultPageSize } =
      resolveDataTablePagination(pagination);
    const page = decodePagination(
      {
        pageIndex: toQueryValue(search.page),
        pageSize: toQueryValue(search.page_size),
      },
      { defaultValue: { pageIndex: 0, pageSize: defaultPageSize } },
    );

    return {
      globalFilter: String(
        decodeGlobalFilter(toQueryValue(search.filter)) ?? "",
      ),
      columnFilters: decodeColumnFilters(
        toQueryValue(search.column_filter),
      ) as ColumnFiltersState,
      pageIndex: page.pageIndex,
      pageSize: pageSizeOptions.includes(page.pageSize)
        ? page.pageSize
        : defaultPageSize,
    };
  }

  /**
   * Turns form field items into column filter options, so one list can back
   * both a form field and a table filter.
   *
   * @param items - The field items. `text` items are translated by the filter,
   *   and `label` items are shown as they are.
   */
  static toFilterOptions(items: readonly FieldItem<string>[]): FilterOption[] {
    return items.map((item) =>
      item.text === undefined
        ? { value: item.value, label: undefined, preText: item.label }
        : { value: item.value, label: item.text },
    );
  }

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
   * Export the filtered and sorted table data to a csv, including rows on other
   * pages. This does not work for multiple header groups.
   *
   * @param table - The table to download to a csv
   * @param filename - The name of the csv file
   */
  static exportToCSV<TData extends RowData>(
    table: Table<DataTableFeatures, TData>,
    filename: string,
  ) {
    const rows = table.getPrePaginatedRowModel().rows;
    const isDownloaded = (column: {
      columnDef: { meta?: { download?: boolean } };
    }) => column.columnDef.meta?.download ?? true;

    const headers = (table.getHeaderGroups()[0]?.headers ?? [])
      .filter((header) => isDownloaded(header.column))
      .map((header) => toCsvField(header.column.columnDef.header));
    const lines = rows.map((row) =>
      row
        .getVisibleCells()
        .filter((cell) => isDownloaded(cell.column))
        .map((cell) => toCsvField(cell.getValue()))
        .join(","),
    );

    // CRLF and a BOM, so Excel reads the columns and non-ASCII text correctly
    const csv = `\uFEFF${[headers.join(","), ...lines].join("\r\n")}`;

    downloadBlob(
      new Blob([csv], { type: "text/csv;charset=utf-8" }),
      `${filename}.csv`,
    );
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

  static fuzzyFilter = fuzzyFilter;
}
