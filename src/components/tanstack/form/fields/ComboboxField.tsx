import { cn } from "cn";

import type { ComboboxProps } from "@/components/custom/Combobox";
import { Combobox } from "@/components/custom/Combobox";
import { FieldClearButton } from "@/components/tanstack/form/FieldClearButton";
import type { FieldWrapperProps } from "@/components/tanstack/form/FieldWrapper";
import {
  FieldWrapper,
  getWrapperProps,
} from "@/components/tanstack/form/FieldWrapper";
import type { FieldItem } from "@/components/tanstack/form/utilities/fieldItems";
import { getLabeledFieldItems } from "@/components/tanstack/form/utilities/fieldItems";
import { useFieldControlProps } from "@/components/tanstack/form/utilities/useFieldControlProps";
import { useTranslation } from "@/i18n/hooks";

type Props<T extends string | number> = {
  items: readonly FieldItem<T>[];
  /**
   * The value to set when the user clears the selection. When set, a clear
   * button shows while an item is selected. Use it for optional fields.
   */
  clearValue?: T;
  disabled?: boolean;
  className?: string;
} & Pick<ComboboxProps<T>, "placeholder" | "searchPlaceholder" | "action"> &
  FieldWrapperProps;

/**
 * A select whose options can be searched by label. Use it over `SelectField`
 * for long lists.
 */
export function ComboboxField<T extends string | number>(props: Props<T>) {
  const {
    placeholder,
    searchPlaceholder,
    items: fieldItems,
    clearValue,
    action,
    disabled = false,
    hasError = false,
  } = props;

  const { t } = useTranslation();
  const { field, controlProps } = useFieldControlProps<T>(hasError);
  const items = getLabeledFieldItems(fieldItems, t);

  const clearable =
    !disabled &&
    clearValue !== undefined &&
    items.some((item) => item.value === field.state.value);

  return (
    <FieldWrapper {...getWrapperProps(props)} labelActivatesField={false}>
      <div className="relative">
        <Combobox
          {...controlProps}
          value={field.state.value}
          onValueChange={field.handleChange}
          items={items}
          placeholder={placeholder}
          searchPlaceholder={searchPlaceholder}
          action={action}
          onOpenChange={(open) => {
            if (!open) field.handleBlur();
          }}
          disabled={disabled}
          className={cn(clearable && "pe-12")}
        />
        {clearable && <FieldClearButton value={clearValue} />}
      </div>
    </FieldWrapper>
  );
}
