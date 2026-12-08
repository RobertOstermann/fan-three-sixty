import type { InvalidateQueryFilters } from "@tanstack/react-query";
import type { CellData, RowData, TableFeatures } from "@tanstack/react-table";

import type { TranslationKey } from "@/i18n/constants";

// Tanstack Query
declare module "@tanstack/react-query" {
  interface Register {
    mutationMeta: {
      /**
       * The queries to invalidate after the mutation succeeds, or `false` to
       * skip invalidation. Defaults to invalidating every query.
       */
      invalidate?: false | InvalidateQueryFilters;
    };
  }
}

// TanStack Table: the interfaces are declared in table-core, so augment that.
declare module "@tanstack/table-core" {
  // Type parameters must match the v9 declarations exactly to merge, even when
  // unused.
  /* eslint-disable @typescript-eslint/no-unused-vars */
  interface TableMeta<
    in out TFeatures extends TableFeatures,
    in out TData extends RowData,
  > {
    /**
     * A function accessible within the `columnHelper` to update data
     *
     * @param value The value of the row data
     */
    updateData?: (value: TData) => void;
    /**
     * A function accessible within the `columnHelper` to delete
     *
     * @param value The value of the row data
     */
    deleteData?: (value: TData) => void;
  }

  interface ColumnMeta<
    in out TFeatures extends TableFeatures,
    in out TData extends RowData,
    TValue extends CellData = CellData,
  > extends FilterOptions {
    /** The class applied to the header */
    className?: string;
    /** The class applied to the column */
    columnClassName?: string;
    /**
     * Enable downloading this column to a csv. Hidden columns are never
     * downloaded.
     *
     * @default true
     */
    download?: boolean;
    /**
     * Hide the column and do not enable unhiding it. This is useful for columns
     * only meant for filtering data.
     *
     * @default false
     */
    hide?: boolean;
    /**
     * Keep a `hide` column in the table's search, e.g. for text that only shows
     * in the expanded row.
     *
     * @default false
     */
    search?: boolean;
  }
  /* eslint-enable @typescript-eslint/no-unused-vars */
}

type FilterOptions = {
  filter?: Filter;
};

type BaseFilter<V extends string> = {
  variant: V;
  className?: string;
  order?: number;
  placeholder: TranslationKey;
};

type SelectFilter = BaseFilter<"select"> & {
  options: readonly FilterOption[];
};

type MultiSelectFilter = BaseFilter<"multiselect"> & {
  options: readonly FilterOption[];
};

export type Filter = SelectFilter | MultiSelectFilter;

export type FilterOption<T = any> = {
  /** The value to filter against */
  value: string;
  /** The translated text to display */
  label: TranslationKey | undefined;
  /** Added before the translated text */
  preText?: string;
  /** Added after the translated text */
  postText?: string;
  /** Custom data used for filtering */
  data?: T;
};

export {};
