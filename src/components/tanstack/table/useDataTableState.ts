import type React from "react";
import { useEffect } from "react";
import { useNavigate, useRouter, useSearch } from "@tanstack/react-router";
import type { RowData, TableMeta, Updater } from "@tanstack/react-table";
import { functionalUpdate, useTable } from "@tanstack/react-table";
import { useTableSearchParams } from "tanstack-table-search-params";

import type {
  DataTableColumnDef,
  DataTableFeatures,
  DataTablePaginationOptions,
  DataTableRow,
} from "@/helper/tanstack/tanstackTable";
import {
  dataTableFeatures,
  resolveDataTablePagination,
  TanstackTable,
} from "@/helper/tanstack/tanstackTable";
import type { TranslationKey } from "@/i18n/constants";

/** The table state `tanstack-table-search-params` keeps in the URL */
type SearchParamsState = Required<
  ReturnType<typeof useTableSearchParams>["state"]
>;

type ManualOptions = {
  /** The number of rows across every page, as the server reports it */
  rowCount: number;
  /**
   * Shown after the count instead of "Rows", for a server that counts something
   * else, e.g. customers with a row per order
   */
  rowCountLabel?: TranslationKey;
};

/** `manual` keeps the server's state in the URL, so it needs search params. */
type ManualFeatures =
  | {
      manual?: undefined;
      /**
       * Determines if the table state should be included in the URL search
       * params. Defaults to `true`
       */
      tableSearchParams?: boolean;
    }
  | {
      /**
       * The server searches, filters, and pages the rows: `data` is the current
       * page only, and the table only keeps its state in the URL. Read that
       * state with `TanstackTable.decodeSearchParams` to fetch the page.
       * Defaults to off
       */
      manual: ManualOptions;
      tableSearchParams?: true;
    };

/** The optional parts of a `DataTable`, as its `features` prop takes them */
export type DataTableFeatureOptions<TData extends RowData> = ManualFeatures & {
  /** The name of the file to download, or `false` to disable downloading */
  download?: string | false;
  /**
   * The expanded row component. Defaults to row expansion disabled.
   *
   * @param row The data for the given row of the table
   */
  expandedRow?: (row: DataTableRow<TData>) => React.ReactElement;
  /** The placeholder for the search filter, or `false` to disable filtering */
  filter?: TranslationKey | false;
  /**
   * Splits the rows into pages. Pass an object to change the page sizes, or
   * `false` to render every row. Defaults to `true`
   */
  pagination?: boolean | DataTablePaginationOptions;
  /** Determines if the row count is shown. Defaults to `true` */
  rowCount?: boolean;
  /** Determines if column hiding is available. Defaults to `true` */
  visibility?: boolean;
};

type Options<TData extends RowData> = {
  columns: DataTableColumnDef<TData>[];
  data: TData[];
  features: DataTableFeatureOptions<TData> | false;
  meta?: TableMeta<DataTableFeatures, TData>;
};

const NO_FEATURES = {
  download: false,
  expandedRow: undefined,
  filter: false,
  pagination: false,
  manual: undefined,
  rowCount: false,
  visibility: false,
  tableSearchParams: false,
} as const;

/**
 * The state behind a `DataTable`: resolves the `features` defaults, syncs
 * sorting, filters, visibility, and the page to the URL search params, clamps a
 * hand-edited page size and a page past the end, resets the page on filter or
 * sort changes, and builds the table.
 *
 * `useTable` returns a new `table` on every state change, so components that
 * take it as a prop re-render with it under the React Compiler.
 *
 * @returns The table, the resolved features, and the pagination settings
 */
export function useDataTableState<TData extends RowData>(
  options: Options<TData>,
) {
  const { columns, data, features, meta } = options;

  const {
    download = "data",
    expandedRow,
    filter = "components.table.filter",
    pagination = true,
    manual,
    rowCount = true,
    visibility = true,
    tableSearchParams = true,
  }: DataTableFeatureOptions<TData> = features === false
    ? NO_FEATURES
    : features;

  const navigate = useNavigate();
  const query = useSearch({ strict: false });
  const router = useRouter();

  const processedColumns = columns.map((column) => {
    if (column.meta?.hide && !column.meta.search) {
      return { ...column, enableGlobalFilter: false };
    }

    return column;
  });
  const hiddenColumnIds = TanstackTable.getHiddenColumnIds(columns);

  const paginationOptions = pagination === true ? {} : pagination;
  const isPaginated = paginationOptions !== false;
  const { pageSizeOptions, defaultPageSize } = resolveDataTablePagination(
    paginationOptions || undefined,
  );
  const defaultPagination = { pageIndex: 0, pageSize: defaultPageSize };

  // Table search params, invisible to TanStack Router: https://github.com/taro-28/tanstack-table-search-params
  const stateAndOnChanges = useTableSearchParams(
    {
      replace: (url) => {
        // `url` is the current path plus the new query, so no route typing applies
        navigate({ href: url });
      },
      // A route's own params widen this type; the library only reads its own
      query: query as Record<string, string>,
      pathname: router.state.location.pathname,
    },
    {
      paramNames: {
        globalFilter: "filter",
        columnFilters: "column_filter",
        pagination: { pageIndex: "page", pageSize: "page_size" },
      },
      // Keeps `page`/`page_size` out of the URL for tables without pagination
      enabled: {
        pagination: isPaginated,
      },
      // Otherwise a missing visibility param decodes to `{}` and shows `meta.hide` columns.
      defaultValues: {
        columnVisibility: hiddenColumnIds,
        pagination: defaultPagination,
      },
    },
  );

  // A hand-edited `page_size` would otherwise give an empty or huge page
  const urlPagination = stateAndOnChanges.state.pagination;
  const searchParamsPagination = urlPagination && {
    pageIndex: urlPagination.pageIndex,
    pageSize: pageSizeOptions.includes(urlPagination.pageSize)
      ? urlPagination.pageSize
      : defaultPageSize,
  };

  // The built-in reset also fires on every refetch; reset only on filter or sort changes.
  const withPageReset =
    <TKey extends "globalFilter" | "columnFilters" | "sorting">(key: TKey) =>
    (updater: Updater<(typeof stateAndOnChanges.state)[TKey]>) =>
      stateAndOnChanges.onStateChange((old: SearchParamsState) => ({
        ...old,
        [key]: functionalUpdate(updater, old[key]),
        pagination: { ...old.pagination, pageIndex: 0 },
      }));
  const searchParamsOnChanges = isPaginated
    ? {
        onGlobalFilterChange: withPageReset("globalFilter"),
        onColumnFiltersChange: withPageReset("columnFilters"),
        onSortingChange: withPageReset("sorting"),
      }
    : {};

  const table = useTable({
    ...(tableSearchParams
      ? { ...stateAndOnChanges, ...searchParamsOnChanges }
      : {}),
    features: dataTableFeatures,
    data,
    columns: processedColumns,
    getRowCanExpand: () => (expandedRow ? true : false),
    enableHiding: visibility,
    enableGlobalFilter: filter !== false,
    globalFilterFn: "fuzzy",
    manualPagination: !isPaginated || manual !== undefined,
    manualFiltering: manual !== undefined,
    manualSorting: manual !== undefined,
    rowCount: manual?.rowCount,
    // Without search params the table owns its state, so keep the built-in reset
    autoResetPageIndex: !tableSearchParams,
    state: tableSearchParams
      ? {
          ...stateAndOnChanges.state,
          ...(searchParamsPagination
            ? { pagination: searchParamsPagination }
            : {}),
          // `meta.hide` columns stay hidden whatever the URL says
          columnVisibility: {
            ...stateAndOnChanges.state.columnVisibility,
            ...hiddenColumnIds,
          },
        }
      : undefined,
    initialState: {
      columnVisibility: hiddenColumnIds,
      pagination: defaultPagination,
    },
    meta,
  });

  // Move back to the last page when it no longer exists, e.g. after deleting
  // the only row on it or opening a URL with a `page` past the end
  const { pageIndex } = table.state.pagination;
  const pageCount = table.getPageCount();
  useEffect(() => {
    if (!isPaginated || pageCount === 0) return;
    if (pageIndex >= pageCount) table.setPageIndex(pageCount - 1);
  }, [isPaginated, pageIndex, pageCount, table]);

  return {
    table,
    features: { download, expandedRow, filter, manual, rowCount, visibility },
    isPaginated,
    pageSizeOptions,
  };
}
