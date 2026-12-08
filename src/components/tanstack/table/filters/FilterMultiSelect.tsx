import type { Column, RowData } from "@tanstack/react-table";
import { Subscribe } from "@tanstack/react-table";
import { cn } from "cn";

import {
  MultiSelect,
  MultiSelectContent,
  MultiSelectGroup,
  MultiSelectItem,
  MultiSelectTrigger,
  MultiSelectValue,
} from "@/components/shadcn/ui/custom/multi-select";
import { getFilterOptionLabel } from "@/components/tanstack/table/filters/filterOptionLabel";
import type { DataTableFeatures } from "@/helper/tanstack/tanstackTable";
import { useTranslation } from "@/i18n/hooks";
import type { Filter } from "@/types/global/tanstack";

type Props<TData extends RowData> = {
  column: Column<DataTableFeatures, TData, unknown>;
  filter: Extract<Filter, { variant: "multiselect" }>;
};

export function FilterMultiSelect<TData extends RowData>(props: Props<TData>) {
  const { column, filter } = props;
  const { t } = useTranslation();

  const options = filter.options.map((option) => ({
    value: option.value,
    label: getFilterOptionLabel(option, t),
  }));

  const handleValuesChange = (nextValues: string[]) => {
    if (nextValues.length === 0) {
      column.setFilterValue(undefined);
    } else {
      column.setFilterValue(nextValues);
    }
  };

  // Builder reads are hidden from the React Compiler, so subscribe to the
  // filter state to keep the selected values current.
  return (
    <Subscribe
      source={column.table.store}
      selector={(state) => state.columnFilters}
    >
      {() => {
        const filterValue = column.getFilterValue();
        const values =
          Array.isArray(filterValue) &&
          filterValue.every((v) => typeof v === "string")
            ? filterValue
            : [];

        return (
          <MultiSelect
            items={options}
            values={values}
            onValuesChange={handleValuesChange}
          >
            <MultiSelectTrigger
              variant="input"
              className={cn("w-72 max-w-full", filter.className)}
            >
              <MultiSelectValue
                placeholder={filter.placeholder}
                overflowBehavior="cutoff"
              />
            </MultiSelectTrigger>
            <MultiSelectContent reset>
              <MultiSelectGroup>
                {options.map((option) => (
                  <MultiSelectItem key={option.value} value={option.value}>
                    {option.label}
                  </MultiSelectItem>
                ))}
              </MultiSelectGroup>
            </MultiSelectContent>
          </MultiSelect>
        );
      }}
    </Subscribe>
  );
}
