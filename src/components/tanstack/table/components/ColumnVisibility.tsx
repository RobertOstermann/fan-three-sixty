import type { RowData, Table } from "@tanstack/react-table";
import { Subscribe } from "@tanstack/react-table";
import { Funnel, RotateCcw } from "lucide-react";

import { Button } from "@/components/shadcn/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/shadcn/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/shadcn/ui/tooltip";
import type { DataTableFeatures } from "@/helper/tanstack/tanstackTable";
import { useTranslation } from "@/i18n/hooks";

type Props<TData extends RowData> = {
  table: Table<DataTableFeatures, TData>;
};

export function ColumnVisibility<TData extends RowData>(props: Props<TData>) {
  const { table } = props;
  const columns = table.getAllColumns();

  const { t } = useTranslation();

  const visibilityColumns = columns.filter(
    (column) => column.getCanHide() && !column.columnDef.meta?.hide,
  );

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger
          render={
            <DropdownMenuTrigger
              render={
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={t("components.table.column.filter_columns")}
                />
              }
            />
          }
        >
          <Funnel />
        </TooltipTrigger>
        <TooltipContent>
          <p>{t("components.table.column.filter_columns")}</p>
        </TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="center" className="cursor-pointer">
        {/* Builder reads are hidden from the React Compiler, so subscribe to
            the visibility state to keep the checkboxes current. */}
        <Subscribe
          source={table.store}
          selector={(state) => state.columnVisibility}
        >
          {() =>
            visibilityColumns.map((column) => (
              <DropdownMenuCheckboxItem
                key={column.id}
                className="capitalize"
                checked={column.getIsVisible()}
                onCheckedChange={(value) => column.toggleVisibility(value)}
              >
                {typeof column.columnDef.header === "string"
                  ? column.columnDef.header
                  : column.id}
              </DropdownMenuCheckboxItem>
            ))
          }
        </Subscribe>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => table.resetColumnVisibility()}
          closeOnClick={false}
        >
          <RotateCcw />
          {t("components.table.column.reset_filter_columns")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
