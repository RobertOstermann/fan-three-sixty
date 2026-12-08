import { cn } from "cn";

import { Label } from "@/components/shadcn/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/shadcn/ui/radio-group";
import type { FieldWrapperProps } from "@/components/tanstack/form/FieldWrapper";
import {
  FieldWrapper,
  getWrapperProps,
} from "@/components/tanstack/form/FieldWrapper";
import type { FieldItem } from "@/components/tanstack/form/utilities/fieldItems";
import { getLabeledFieldItems } from "@/components/tanstack/form/utilities/fieldItems";
import { radioCardVariants } from "@/components/tanstack/form/utilities/radioCardVariants";
import { useFieldControlProps } from "@/components/tanstack/form/utilities/useFieldControlProps";
import { useTranslation } from "@/i18n/hooks";

type Props<T> = {
  items: readonly FieldItem<T>[];
  /** Lays the options out in a row instead of a column */
  horizontal?: boolean;
  disabled?: boolean;
} & FieldWrapperProps;

/**
 * A single choice from a short list of options, shown as selectable cards with
 * a radio in each. The checked card is highlighted.
 */
export function RadioGroupField<T extends string>(props: Props<T>) {
  const {
    items: fieldItems,
    horizontal = false,
    disabled,
    hasError = false,
  } = props;

  const { t } = useTranslation();
  const { field, ids, formError, controlProps } =
    useFieldControlProps<T>(hasError);
  const items = getLabeledFieldItems(fieldItems, t);

  return (
    <FieldWrapper {...getWrapperProps(props)} labelActivatesField={false}>
      <RadioGroup
        {...controlProps}
        name={field.name}
        value={field.state.value ?? ""}
        onValueChange={(value) => field.handleChange(value as T)}
        disabled={disabled}
        className={cn(
          "gap-2",
          horizontal && "sm:auto-cols-fr sm:grid-flow-col sm:grid-cols-none",
        )}
      >
        {items.map((item) => {
          const id = `${ids.id}-${item.value}`;

          return (
            // The whole card is the click target for its radio
            <Label
              key={item.value}
              htmlFor={id}
              className={radioCardVariants({ invalid: formError })}
            >
              <RadioGroupItem
                id={id}
                value={item.value}
                disabled={item.disabled}
                aria-invalid={formError}
              />
              {item.label}
            </Label>
          );
        })}
      </RadioGroup>
    </FieldWrapper>
  );
}
