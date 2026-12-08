import type { Column, RowData } from "@tanstack/react-table";
import { Subscribe } from "@tanstack/react-table";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/ui/select";
import { getFilterOptionLabel } from "@/components/tanstack/table/filters/filterOptionLabel";
import type { DataTableFeatures } from "@/helper/tanstack/tanstackTable";
import { useTranslation } from "@/i18n/hooks";
import type { Filter } from "@/types/global/tanstack";

type Props<TData extends RowData> = {
  column: Column<DataTableFeatures, TData, unknown>;
  filter: Extract<Filter, { variant: "select" }>;
};

export function FilterSelect<TData extends RowData>(props: Props<TData>) {
  const { column, filter } = props;

  const { t } = useTranslation();

  // Lets `SelectValue` render the selected option's label instead of its raw value
  const optionItems = filter.options.map((option) => ({
    value: option.value,
    label: getFilterOptionLabel(option, t),
  }));
  const items = [
    { value: "_placeholder_", label: t("text.any") },
    ...optionItems,
  ];

  // Builder reads are hidden from the React Compiler, so subscribe to the
  // filter state to keep the selected value current.
  return (
    <Subscribe
      source={column.table.store}
      selector={(state) => state.columnFilters}
    >
      {() => {
        const rawFilterValue = column.getFilterValue();
        const filterValue =
          typeof rawFilterValue === "string" ? rawFilterValue : undefined;

        return (
          <Select
            key={column.id}
            name={column.id}
            value={filterValue ?? ""}
            items={items}
            onValueChange={(value) => {
              if (value === null || value === "_placeholder_") {
                column.setFilterValue(undefined);
                return;
              }

              column.setFilterValue(value);
            }}
          >
            <SelectTrigger className={filter.className}>
              <SelectValue placeholder={t(filter.placeholder)} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem
                value="_placeholder_"
                className="text-muted-foreground focus:text-primary"
              >
                {t("text.any")}
              </SelectItem>
              {optionItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      }}
    </Subscribe>
  );
}
