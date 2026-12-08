import type { NumericFormatProps } from "react-number-format";
import { NumericFormat } from "react-number-format";

import { Input } from "@/components/shadcn/ui/input";
import { Label } from "@/components/shadcn/ui/label";
import type { FieldWrapperProps } from "@/components/tanstack/form/FieldWrapper";
import {
  FieldWrapper,
  getWrapperProps,
} from "@/components/tanstack/form/FieldWrapper";
import { useFieldControlProps } from "@/components/tanstack/form/utilities/useFieldControlProps";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";
import type { OmitStrict } from "@/types/utilities";

type Props = {
  placeholder?: TranslationKey;
  inputProps?: OmitStrict<NumericFormatProps, "placeholder">;
  allowNegative?: boolean;
  decimalScale?: number;
  fixedDecimalScale?: boolean;
  thousandSeparator?: boolean | string;
  /** Not translated, for symbols like a currency. */
  prefix?: string;
  suffix?: TranslationKey;
} & FieldWrapperProps;

export function NumberField(props: Props) {
  const {
    placeholder,
    inputProps,
    allowNegative = false,
    decimalScale = 0,
    fixedDecimalScale = false,
    thousandSeparator = false,
    prefix,
    suffix,
    hasError = false,
  } = props;

  const { t } = useTranslation();
  // `""` once cleared, so a required number can fail validation (see `numberFieldSchema`)
  const { field, controlProps } = useFieldControlProps<number | "">(hasError);

  return (
    <FieldWrapper {...getWrapperProps(props)}>
      <NumericFormat
        {...controlProps}
        customInput={Input}
        inputMode="numeric"
        allowNegative={allowNegative}
        decimalScale={decimalScale}
        fixedDecimalScale={fixedDecimalScale}
        thousandSeparator={thousandSeparator}
        prefix={prefix}
        suffix={suffix ? t(suffix) : undefined}
        placeholder={placeholder ? t(placeholder) : undefined}
        value={field.state.value ?? ""}
        onBlur={field.handleBlur}
        onValueChange={(values) => {
          const { floatValue } = values;
          field.handleChange(floatValue ?? "");
        }}
        className="w-full"
        autoComplete="off"
        {...inputProps}
      />
    </FieldWrapper>
  );
}

export function RawNumberField(props: Props & { id: string }) {
  const {
    id,
    label,
    inputProps,
    allowNegative = true,
    decimalScale,
    fixedDecimalScale = false,
    thousandSeparator = false,
    placeholder,
    prefix,
    suffix,
  } = props;

  const { t } = useTranslation();

  return (
    <div className="flex w-full flex-col gap-1">
      <Label htmlFor={id}>{t(label)}</Label>
      <NumericFormat
        id={id}
        customInput={Input}
        allowNegative={allowNegative}
        decimalScale={decimalScale}
        fixedDecimalScale={fixedDecimalScale}
        thousandSeparator={thousandSeparator}
        prefix={prefix}
        suffix={suffix ? t(suffix) : undefined}
        placeholder={placeholder ? t(placeholder) : undefined}
        className="w-full"
        {...inputProps}
      />
      <div className="pb-4" />
    </div>
  );
}
