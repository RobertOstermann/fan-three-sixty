import { cn } from "cn";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/ui/select";
import { FieldClearButton } from "@/components/tanstack/form/FieldClearButton";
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

type Props<T> = {
  placeholder: TranslationKey;
  items: readonly FieldItem<T>[];
  /**
   * The value to set when the user clears the selection. When set, a clear
   * button shows while an item is selected. Use it for optional fields.
   */
  clearValue?: T;
  disabled?: boolean;
} & FieldWrapperProps;

export function SelectField<T extends string | number | boolean>(
  props: Props<T>,
) {
  const {
    placeholder,
    items: fieldItems,
    clearValue,
    disabled,
    hasError = false,
  } = props;

  const { t } = useTranslation();
  const { field, controlProps } = useFieldControlProps<T>(hasError);
  const items = getLabeledFieldItems(fieldItems, t);

  const valueMap = new Map(
    items.map((item) => [String(item.value), item.value]),
  );

  const currentItem = items.find((item) => item.value === field.state.value);
  const displayValue = currentItem ? String(currentItem.value) : null;
  const clearable =
    clearValue !== undefined && currentItem !== undefined && !disabled;
  // Lets `SelectValue` render the selected item's label instead of its raw value
  const selectItems = items.map((item) => ({
    value: String(item.value),
    label: item.label,
  }));

  return (
    <FieldWrapper {...getWrapperProps(props)} labelActivatesField={false}>
      <div className="relative">
        <Select
          value={displayValue}
          items={selectItems}
          onValueChange={(stringValue) => {
            if (stringValue === null) return;

            const convertedValue = valueMap.get(stringValue);
            if (convertedValue !== undefined) {
              field.handleChange(convertedValue);
            }
          }}
          name={field.name}
          disabled={disabled}
        >
          <SelectTrigger
            {...controlProps}
            className={cn("w-full", clearable && "pe-12")}
          >
            <SelectValue placeholder={t(placeholder)} />
          </SelectTrigger>
          <SelectContent>
            {items.map((item) => (
              // Keyed by value: labels can repeat (e.g. two contracts with the
              // same name), values can't.
              <SelectItem key={String(item.value)} value={String(item.value)}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {clearable && <FieldClearButton value={clearValue} />}
      </div>
    </FieldWrapper>
  );
}
