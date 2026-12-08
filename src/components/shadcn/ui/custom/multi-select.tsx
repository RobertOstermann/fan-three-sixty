// https://wds-shadcn-registry.netlify.app/components/multi-select/
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "cn";
import { CheckIcon, ChevronsUpDownIcon, RotateCcw, XIcon } from "lucide-react";

import { Badge } from "@/components/shadcn/ui/badge";
import { Button } from "@/components/shadcn/ui/button";
import {
  Command,
  CommandEmpty,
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
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

type MultiSelectContextType = {
  open: boolean;
  setOpen: (open: boolean) => void;
  selectedValues: Set<string>;
  toggleValue: (value: string) => void;
  resetValues: () => void;
  items: readonly MultiSelectOption[];
};

/** An option's value and the label its badge shows when it's selected */
export type MultiSelectOption = {
  value: string;
  label: ReactNode;
};
const MultiSelectContext = createContext<MultiSelectContextType | null>(null);

export function MultiSelect({
  children,
  items,
  values,
  defaultValues,
  onValuesChange,
  onOpenChange,
}: {
  children: ReactNode;
  /** Every option, so `MultiSelectValue` can show the selected ones' labels */
  items: readonly MultiSelectOption[];
  values?: string[];
  defaultValues?: string[];
  onValuesChange?: (values: string[]) => void;
  /** Called when the popup opens or closes */
  onOpenChange?: (open: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [selectedValues, setSelectedValues] = useState(
    new Set<string>(values ?? defaultValues),
  );

  function toggleValue(value: string) {
    const computeNext = (current: Set<string>) => {
      const next = new Set(current);
      if (next.has(value)) {
        next.delete(value);
      } else {
        next.add(value);
      }
      return next;
    };

    if (values !== undefined) {
      // Controlled: derive from props and notify only
      const nextSet = computeNext(new Set(values));
      onValuesChange?.([...nextSet]);
      return;
    }

    // Uncontrolled: update internal state and notify
    setSelectedValues((prev) => {
      const nextSet = computeNext(prev);
      onValuesChange?.([...nextSet]);
      return nextSet;
    });
  }

  function resetValues() {
    if (values !== undefined) {
      // Controlled: notify parent to clear
      onValuesChange?.([]);
      return;
    }

    // Uncontrolled: clear internal state and notify
    setSelectedValues(() => {
      onValuesChange?.([]);
      return new Set<string>();
    });
  }

  return (
    <MultiSelectContext
      value={{
        open,
        setOpen,
        selectedValues: values ? new Set(values) : selectedValues,
        toggleValue,
        resetValues,
        items,
      }}
    >
      <Popover
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          onOpenChange?.(next);
        }}
      >
        {children}
      </Popover>
    </MultiSelectContext>
  );
}

export function MultiSelectTrigger({
  className,
  children,
  ...props
}: {
  className?: string;
  children?: ReactNode;
} & ComponentPropsWithoutRef<typeof Button>) {
  const { open } = useMultiSelectContext();

  return (
    <PopoverTrigger
      render={
        <Button
          {...props}
          variant={props.variant ?? "outline"}
          role={props.role ?? "combobox"}
          aria-expanded={props["aria-expanded"] ?? open}
          className={cn(
            "flex h-auto min-h-9 w-fit items-center justify-between gap-2 overflow-hidden rounded-md border border-input px-3 py-1.5 text-sm",
            className,
          )}
        />
      }
    >
      {children}
      <ChevronsUpDownIcon className="size-4 shrink-0 opacity-50" />
    </PopoverTrigger>
  );
}

export function MultiSelectValue({
  placeholder,
  clickToRemove = true,
  className,
  overflowBehavior = "wrap-when-open",
  ...props
}: {
  placeholder?: TranslationKey;
  clickToRemove?: boolean;
  overflowBehavior?: "wrap" | "wrap-when-open" | "cutoff";
} & Omit<ComponentPropsWithoutRef<"div">, "children">) {
  const { t } = useTranslation();
  const { selectedValues, toggleValue, items, open } = useMultiSelectContext();
  const labels = new Map(items.map((item) => [item.value, item.label]));
  const [overflowAmount, setOverflowAmount] = useState(0);
  const valueRef = useRef<HTMLDivElement>(null);
  const overflowRef = useRef<HTMLDivElement>(null);

  const shouldWrap =
    overflowBehavior === "wrap" ||
    (overflowBehavior === "wrap-when-open" && open);

  useLayoutEffect(() => {
    if (valueRef.current === null) return;

    setOverflowAmount(countOverflow(valueRef.current, overflowRef.current));
  }, [selectedValues, shouldWrap]);

  function handleResize(node: HTMLDivElement) {
    valueRef.current = node;

    const observer = new ResizeObserver(() =>
      setOverflowAmount(countOverflow(node, overflowRef.current)),
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      valueRef.current = null;
    };
  }

  if (selectedValues.size === 0 && placeholder) {
    return (
      <span className="min-w-0 overflow-hidden font-normal text-muted-foreground">
        {t(placeholder)}
      </span>
    );
  }

  return (
    <div
      {...props}
      ref={handleResize}
      className={cn(
        "flex w-full gap-1.5 overflow-hidden",
        shouldWrap && "h-full flex-wrap",
        className,
      )}
    >
      {[...selectedValues]
        .filter((value) => labels.has(value))
        .map((value) => (
          <Badge
            variant="outline"
            data-selected-item
            className="group flex items-center gap-1"
            key={value}
            onClick={
              clickToRemove
                ? (e) => {
                    e.stopPropagation();
                    toggleValue(value);
                  }
                : undefined
            }
          >
            {labels.get(value)}
            {clickToRemove && (
              <XIcon className="size-2 text-muted-foreground group-hover:text-destructive" />
            )}
          </Badge>
        ))}
      <Badge
        style={{
          display: overflowAmount > 0 && !shouldWrap ? "block" : "none",
        }}
        variant="outline"
        ref={overflowRef}
      >
        +{overflowAmount}
      </Badge>
    </div>
  );
}

export function MultiSelectContent({
  search = true,
  reset,
  children,
  ...props
}: {
  search?:
    boolean | { placeholder?: TranslationKey; emptyMessage?: TranslationKey };
  reset?: boolean | { onReset?: () => void; label?: TranslationKey };
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<typeof Command>, "children">) {
  const canSearch = typeof search === "object" ? true : search;
  const canReset = typeof reset === "object" ? true : reset;

  const { t } = useTranslation();
  const { resetValues } = useMultiSelectContext();

  const searchPlaceholder =
    typeof search === "object" ? search.placeholder : undefined;
  const emptyMessage =
    (typeof search === "object" ? search.emptyMessage : undefined) ??
    "components.table.no_results";
  const resetLabel =
    (typeof reset === "object" ? reset.label : undefined) ??
    "components.form.reset";
  const handleReset = () => {
    resetValues();

    if (typeof reset === "object" && reset?.onReset) reset.onReset();
  };

  return (
    <PopoverContent className="min-w-(--anchor-width) p-0" align="start">
      <Command {...props}>
        {canSearch ? (
          <CommandInput
            placeholder={searchPlaceholder ? t(searchPlaceholder) : undefined}
          />
        ) : (
          <button autoFocus className="sr-only" />
        )}
        <CommandList>
          {canSearch && (
            <CommandEmpty className="text-muted-foreground">
              {t(emptyMessage)}
            </CommandEmpty>
          )}
          <div className="max-h-[250px] overflow-x-hidden overflow-y-auto">
            {children}
          </div>
          {canReset ? (
            <>
              <CommandSeparator />
              <CommandGroup>
                <CommandItem value="__reset__" onSelect={handleReset}>
                  <RotateCcw />
                  {t(resetLabel)}
                </CommandItem>
              </CommandGroup>
            </>
          ) : undefined}
        </CommandList>
      </Command>
    </PopoverContent>
  );
}

/**
 * An option of a `MultiSelect`. Search matches `value`, so a string `children`
 * is added to `keywords` unless they're given, so the label is searched too.
 */
export function MultiSelectItem({
  value,
  children,
  onSelect,
  keywords,
  ...props
}: {
  value: string;
} & Omit<ComponentPropsWithoutRef<typeof CommandItem>, "value">) {
  const { toggleValue, selectedValues } = useMultiSelectContext();
  const isSelected = selectedValues.has(value);

  return (
    <CommandItem
      {...props}
      value={value}
      keywords={
        keywords ?? (typeof children === "string" ? [children] : undefined)
      }
      onSelect={(v) => {
        toggleValue(v);
        onSelect?.(v);
      }}
    >
      <CheckIcon
        className={cn("me-2 size-4", isSelected ? "opacity-100" : "opacity-0")}
      />
      {children}
    </CommandItem>
  );
}

export function MultiSelectGroup(
  props: ComponentPropsWithoutRef<typeof CommandGroup>,
) {
  return <CommandGroup {...props} />;
}

export function MultiSelectSeparator(
  props: ComponentPropsWithoutRef<typeof CommandSeparator>,
) {
  return <CommandSeparator {...props} />;
}

/**
 * Hides the selected badges that don't fit in the container, last first, and
 * shows the overflow badge when any are hidden.
 *
 * @returns The number of hidden badges
 */
function countOverflow(
  containerElement: HTMLElement,
  overflowElement: HTMLElement | null,
) {
  const items = containerElement.querySelectorAll<HTMLElement>(
    "[data-selected-item]",
  );

  if (overflowElement !== null) overflowElement.style.display = "none";
  items.forEach((child) => child.style.removeProperty("display"));
  let amount = 0;
  for (let i = items.length - 1; i >= 0; i--) {
    const child = items[i];
    if (!child) continue;
    if (containerElement.scrollWidth <= containerElement.clientWidth) {
      break;
    }
    amount = items.length - i;
    child.style.display = "none";
    overflowElement?.style.removeProperty("display");
  }
  return amount;
}

function useMultiSelectContext() {
  const context = useContext(MultiSelectContext);
  if (context === null) {
    throw new Error(
      "useMultiSelectContext must be used within a MultiSelectContext",
    );
  }
  return context;
}
