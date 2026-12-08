import type { Header, RowData } from "@tanstack/react-table";
import { flexRender, Subscribe } from "@tanstack/react-table";
import { cn } from "cn";
import { ArrowDown, ArrowUp, ChevronsUpDown, EyeOff } from "lucide-react";

import { Button } from "@/components/shadcn/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/shadcn/ui/dropdown-menu";
import type { DataTableFeatures } from "@/helper/tanstack/tanstackTable";
import { useTranslation } from "@/i18n/hooks";

type Props<TData extends RowData, TValue> = React.ComponentProps<"div"> & {
  header: Header<DataTableFeatures, TData, TValue>;
};

export function ColumnHeader<TData extends RowData, TValue>(
  props: Props<TData, TValue>,
) {
  const { header, className } = props;
  const { column } = header;

  const { t } = useTranslation();

  const element = flexRender(column.columnDef.header, header.getContext());

  if (!column.getCanSort()) {
    if (column.getCanHide()) {
      return (
        <div className={cn("flex items-center gap-2", className)}>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  variant="ghost"
                  size="sm"
                  className="-ms-3 h-8 data-popup-open:bg-accent"
                />
              }
            >
              {element}
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem onClick={() => column.toggleVisibility(false)}>
                <EyeOff />
                {t("components.table.column.hide")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      );
    }

    return <div className={cn("font-semibold", className)}>{element}</div>;
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="sm"
              className="-ms-3 h-8 data-popup-open:bg-accent"
            />
          }
        >
          {element}
          {/* Builder reads are hidden from the React Compiler, so subscribe to
              the sorting state to keep the icon current. */}
          <Subscribe
            source={column.table.store}
            selector={(state) => state.sorting}
          >
            {() =>
              column.getIsSorted() === "desc" ? (
                <ArrowDown />
              ) : column.getIsSorted() === "asc" ? (
                <ArrowUp />
              ) : (
                <ChevronsUpDown />
              )
            }
          </Subscribe>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start">
          <DropdownMenuItem onClick={() => column.toggleSorting(false)}>
            <ArrowUp />
            {t("components.table.column.sort_asc")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => column.toggleSorting(true)}>
            <ArrowDown />
            {t("components.table.column.sort_desc")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => column.clearSorting()}>
            <ChevronsUpDown />
            {t("components.table.column.sort_none")}
          </DropdownMenuItem>
          {column.getCanHide() && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => column.toggleVisibility(false)}>
                <EyeOff />
                {t("components.table.column.hide")}
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
