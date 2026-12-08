import { useEffect } from "react";
import { useNavigate, useRouter, useSearch } from "@tanstack/react-router";
import type { RowData, Updater } from "@tanstack/react-table";
import { functionalUpdate, useTable } from "@tanstack/react-table";
import { useTableSearchParams } from "tanstack-table-search-params";

import type { DataTableColumnDef } from "@/helper/tanstack/tanstackTable";
import {
  dataTableFeatures,
  DEFAULT_PAGE_SIZE,
  PAGE_SIZE_OPTIONS,
  TanstackTable,
} from "@/helper/tanstack/tanstackTable";
import type { TranslationKey } from "@/i18n/constants";

/** The table state `tanstack-table-search-params` keeps in the URL */
type SearchParamsState = Required<
  ReturnType<typeof useTableSearchParams>["state"]
>;

/** The optional parts of a `DataTable`, as its `features` prop takes them */
export type DataTableFeatureOptions = {
  /** The placeholder for the search filter, or `false` to disable filtering */
  filter?: TranslationKey | false;
  /** Splits the rows into pages. Defaults to `true` */
  pagination?: boolean;
  /** Determines if the row count is shown. Defaults to `true` */
  rowCount?: boolean;
  /**
   * Determines if the table state should be included in the URL search params.
   * Defaults to `true`
   */
  tableSearchParams?: boolean;
};

type Options<TData extends RowData> = {
  columns: DataTableColumnDef<TData>[];
  data: TData[];
  features: DataTableFeatureOptions;
};

/**
 * The state behind a `DataTable`: resolves the `features` defaults, syncs
 * sorting, filters, and the page to the URL search params, clamps a hand-edited
 * page size and a page past the end, resets the page on filter or sort changes,
 * and builds the table.
 *
 * `useTable` returns a new `table` on every state change, so components that
 * take it as a prop re-render with it under the React Compiler.
 *
 * @returns The table, the resolved features, and whether it is paginated
 */
export function useDataTableState<TData extends RowData>(
  options: Options<TData>,
) {
  const { columns, data, features } = options;

  const {
    filter = "components.table.filter",
    pagination = true,
    rowCount = true,
    tableSearchParams = true,
  } = features;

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

  const defaultPagination = { pageIndex: 0, pageSize: DEFAULT_PAGE_SIZE };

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
        pagination,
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
    pageSize: PAGE_SIZE_OPTIONS.includes(urlPagination.pageSize)
      ? urlPagination.pageSize
      : DEFAULT_PAGE_SIZE,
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
  const searchParamsOnChanges = pagination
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
    // Only `meta.hide` columns are hidden, and they cannot be shown
    enableHiding: false,
    enableGlobalFilter: filter !== false,
    globalFilterFn: "fuzzy",
    manualPagination: !pagination,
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
  });

  // Move back to the last page when it no longer exists, e.g. after deleting
  // the only row on it or opening a URL with a `page` past the end
  const { pageIndex } = table.state.pagination;
  const pageCount = table.getPageCount();
  useEffect(() => {
    if (!pagination || pageCount === 0) return;
    if (pageIndex >= pageCount) table.setPageIndex(pageCount - 1);
  }, [pagination, pageIndex, pageCount, table]);

  return { table, features: { filter, rowCount }, isPaginated: pagination };
}
