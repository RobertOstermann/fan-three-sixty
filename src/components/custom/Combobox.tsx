import { useId, useState } from "react";
import { cn } from "cn";
import { ms } from "convert";
import Fuse from "fuse.js";
import { CheckIcon, ChevronDownIcon, PlusIcon } from "lucide-react";
import { useDebounce } from "use-debounce";

import { Button } from "@/components/shadcn/ui/button";
import {
  Command,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/shadcn/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/ui/popover";
import type { LabeledFieldItem } from "@/components/tanstack/form/utilities/fieldItems";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

/**
 * `ignoreLocation` so a match late in a long label still counts, as in
 * `DevNavigation`.
 */
const FUSE_OPTIONS = {
  keys: ["label", "description"],
  threshold: 0.3,
  findAllMatches: true,
  shouldSort: false,
  ignoreLocation: true,
};

/** How long typing must pause before the list filters. */
const SEARCH_DEBOUNCE = ms("0.5s");

/** An option of a `Combobox`, with an optional second line. */
export type ComboboxItem<T> = LabeledFieldItem<T> & {
  /** Shown under the label, and searched with it */
  description?: string;
};

export type ComboboxProps<T extends string | number> = {
  value: T | undefined;
  onValueChange: (value: T) => void;
  items: readonly ComboboxItem<T>[];
  placeholder: TranslationKey;
  /** @default "components.form.search" */
  searchPlaceholder?: TranslationKey;
  /**
   * An extra option listed above the items, such as "Add client". Picking it
   * closes the list and calls `onSelect`; it never becomes the value.
   */
  action?: {
    text: TranslationKey;
    onSelect: () => void;
  };
  onOpenChange?: (open: boolean) => void;
  id?: string;
  /** The label's id; the trigger is labelled by it and the current value */
  "aria-labelledby"?: string;
  /** The error message's id, so screen readers read it with the trigger */
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  disabled?: boolean;
  /** Classes for the trigger */
  className?: string;
};

/**
 * A select whose options can be searched by label and description. Use it over
 * `Select` for long lists. In a form, use `ComboboxField`.
 */
export function Combobox<T extends string | number>(props: ComboboxProps<T>) {
  const {
    value,
    onValueChange,
    items,
    placeholder,
    searchPlaceholder = "components.form.search",
    action,
    onOpenChange,
    id,
    "aria-labelledby": labelledBy,
    "aria-describedby": describedBy,
    "aria-invalid": invalid,
    disabled = false,
    className,
  } = props;

  const { t } = useTranslation();
  const valueId = useId();

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search.trim(), SEARCH_DEBOUNCE);

  const currentItem = items.find((item) => item.value === value);

  // Fuse, not `cmdk`, which would merge items with the same label.
  const fuse = new Fuse(items, FUSE_OPTIONS);
  const filteredItems = debouncedSearch
    ? fuse.search(debouncedSearch).map((result) => result.item)
    : items;

  const close = () => {
    setOpen(false);
    setSearch("");
    onOpenChange?.(false);
  };

  return (
    <Popover
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) return close();
        setOpen(true);
        onOpenChange?.(true);
      }}
    >
      <PopoverTrigger
        render={
          <Button
            id={id}
            variant="input"
            role="combobox"
            aria-expanded={open}
            aria-invalid={invalid}
            aria-describedby={describedBy}
            disabled={disabled}
            aria-labelledby={labelledBy && `${labelledBy} ${valueId}`}
            className={cn("w-full justify-between font-normal", className)}
          />
        }
      >
        <span
          id={valueId}
          className={cn("truncate", !currentItem && "text-muted-foreground")}
        >
          {currentItem ? currentItem.label : t(placeholder)}
        </span>
        <ChevronDownIcon className="size-4 opacity-50" />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-(--anchor-width) p-0">
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={t(searchPlaceholder)}
            value={search}
            onValueChange={setSearch}
          />
          <CommandList>
            {action && (
              <>
                <CommandGroup>
                  <CommandItem
                    value="__action__"
                    onSelect={() => {
                      close();
                      action.onSelect();
                    }}
                  >
                    <PlusIcon />
                    <span className="truncate">{t(action.text)}</span>
                  </CommandItem>
                </CommandGroup>
                <CommandSeparator />
              </>
            )}
            {filteredItems.length === 0 && (
              // Not `CommandEmpty`, which counts the action as a result
              <div className="py-6 text-center text-sm">
                {t("components.table.no_results")}
              </div>
            )}
            <CommandGroup>
              {filteredItems.map((item) => (
                <CommandItem
                  key={String(item.value)}
                  value={String(item.value)}
                  disabled={item.disabled}
                  onSelect={() => {
                    onValueChange(item.value);
                    close();
                  }}
                >
                  <div className="flex min-w-0 flex-col">
                    <span className="truncate">{item.label}</span>
                    {item.description && (
                      <span className="truncate text-xs text-muted-foreground">
                        {item.description}
                      </span>
                    )}
                  </div>
                  <CheckIcon
                    className={cn(
                      "ms-auto",
                      item.value === value ? "opacity-100" : "opacity-0",
                    )}
                  />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
