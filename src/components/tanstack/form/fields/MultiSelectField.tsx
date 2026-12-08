import { cn } from "cn";
import { CheckIcon } from "lucide-react";

import { CommandItem } from "@/components/shadcn/ui/command";
import {
  MultiSelect,
  MultiSelectContent,
  MultiSelectGroup,
  MultiSelectItem,
  MultiSelectSeparator,
  MultiSelectTrigger,
  MultiSelectValue,
} from "@/components/shadcn/ui/custom/multi-select";
import type { FieldWrapperProps } from "@/components/tanstack/form/FieldWrapper";
import {
  FieldWrapper,
  getWrapperProps,
} from "@/components/tanstack/form/FieldWrapper";
import type { FieldItem } from "@/components/tanstack/form/utilities/fieldItems";
import { getLabeledFieldItems } from "@/components/tanstack/form/utilities/fieldItems";
import { useFieldControlProps } from "@/components/tanstack/form/utilities/useFieldControlProps";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

type Props = {
  placeholder: TranslationKey;
  /** @default "components.form.search" */
  searchPlaceholder?: TranslationKey;
  items: readonly FieldItem<string>[];
  /** Adds a "Select all" / "Clear all" toggle above the items. */
  allowSelectAll?: boolean;
  disabled?: boolean;
  className?: string;
} & FieldWrapperProps;

/** A searchable select that holds several values, stored as a `string[]`. */
export function MultiSelectField(props: Props) {
  const {
    placeholder,
    searchPlaceholder = "components.form.search",
    items: fieldItems,
    allowSelectAll = false,
    disabled = false,
    hasError = false,
  } = props;

  const { t } = useTranslation();
  const { field, controlProps } = useFieldControlProps<string[]>(hasError);
  const items = getLabeledFieldItems(fieldItems, t);

  const values = field.state.value;
  const allSelected =
    items.length > 0 && items.every((item) => values.includes(item.value));

  return (
    <FieldWrapper {...getWrapperProps(props)} labelActivatesField={false}>
      <MultiSelect
        items={items}
        values={values}
        onValuesChange={field.handleChange}
      >
        <MultiSelectTrigger
          {...controlProps}
          variant="input"
          disabled={disabled}
          className="w-full"
          onBlur={field.handleBlur}
        >
          <MultiSelectValue
            placeholder={placeholder}
            overflowBehavior="cutoff"
          />
        </MultiSelectTrigger>
        <MultiSelectContent search={{ placeholder: searchPlaceholder }}>
          {allowSelectAll && items.length > 0 && (
            <>
              <MultiSelectGroup forceMount>
                <CommandItem
                  value="__select_all__"
                  forceMount
                  onSelect={() =>
                    field.handleChange(
                      allSelected ? [] : items.map((item) => item.value),
                    )
                  }
                >
                  <CheckIcon
                    className={cn(
                      "me-2 size-4",
                      allSelected ? "opacity-100" : "opacity-0",
                    )}
                  />
                  {t(
                    allSelected
                      ? "components.form.clear_all"
                      : "components.form.select_all",
                  )}
                </CommandItem>
              </MultiSelectGroup>
              <MultiSelectSeparator />
            </>
          )}
          <MultiSelectGroup>
            {items.map((item) => (
              <MultiSelectItem key={item.value} value={item.value}>
                {item.label}
              </MultiSelectItem>
            ))}
          </MultiSelectGroup>
        </MultiSelectContent>
      </MultiSelect>
    </FieldWrapper>
  );
}
