import { useState } from "react";
import type { CountryCode } from "libphonenumber-js";
import {
  getCountryCallingCode,
  isSupportedCountry,
  parsePhoneNumberFromString,
} from "libphonenumber-js";

import { Input } from "@/components/shadcn/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/shadcn/ui/select";
import type { FieldWrapperProps } from "@/components/tanstack/form/FieldWrapper";
import {
  FieldWrapper,
  getWrapperProps,
} from "@/components/tanstack/form/FieldWrapper";
import { useFieldControlProps } from "@/components/tanstack/form/utilities/useFieldControlProps";
import { getPhoneNumberCountryCodeOptions } from "@/helper/phone/phoneNumber";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

const E164_PATTERN = /^\+\d+$/;

type Props = {
  /**
   * The country picked while the field has no number, until the user picks one.
   * Follows changes, such as a trial site picked later in the form.
   *
   * @default "US"
   */
  defaultCountry?: string;
  placeholder?: TranslationKey;
  disabled?: boolean;
} & FieldWrapperProps;

/** The number's country and the part after its calling code, as shown. */
function splitValue(value: string) {
  if (!E164_PATTERN.test(value)) return { country: undefined, national: value };

  const phone = parsePhoneNumberFromString(value);

  return phone
    ? { country: phone.country, national: phone.nationalNumber as string }
    : { country: undefined, national: value };
}

/**
 * Builds the E.164 value from what was typed. A number typed with its own `+`
 * calling code keeps it; otherwise it's read as a national number of `country`,
 * so a trunk prefix (UK `0`, US `1`) is dropped.
 */
function toValue(country: CountryCode, input: string) {
  const digits = input.replace(/\D/g, "");
  if (!digits) return "";

  const isInternational = input.trim().startsWith("+");
  const phone = isInternational
    ? parsePhoneNumberFromString(`+${digits}`)
    : parsePhoneNumberFromString(digits, country);

  return (
    phone?.number ??
    (isInternational
      ? `+${digits}`
      : `+${getCountryCallingCode(country)}${digits}`)
  );
}

/**
 * A phone number with a country calling code picker. The value is the number in
 * E.164 format (`+14842452629`), or `""` while no digits are entered. Validate
 * it with `phoneSchema`.
 *
 * The country comes from the value, then the user's pick, then
 * `defaultCountry`. A value set from outside (a reset, or a removed row's
 * neighbor moving up) replaces what's shown. A stored value that isn't E.164
 * (free text such as `(484) 245-2629`) is shown as is and kept until edited, so
 * opening a form never blanks it. Editing it saves E.164.
 */
export function PhoneField(props: Props) {
  const {
    defaultCountry = "US",
    placeholder,
    disabled,
    hasError = false,
  } = props;

  const { t, language } = useTranslation();
  const { field, formError, controlProps } =
    useFieldControlProps<string>(hasError);

  const value = field.state.value ?? "";
  const [pickedCountry, setPickedCountry] = useState<CountryCode>();
  const [input, setInput] = useState(() => splitValue(value).national);
  const [lastValue, setLastValue] = useState(value);

  // A value that isn't the one this field last set came from outside.
  if (value !== lastValue) {
    setLastValue(value);
    setInput(splitValue(value).national);
    setPickedCountry(undefined);
  }

  const country: CountryCode =
    pickedCountry ??
    splitValue(value).country ??
    (isSupportedCountry(defaultCountry) ? defaultCountry : "US");

  const items = getPhoneNumberCountryCodeOptions(language || "en-US", country);

  const update = (nextCountry: CountryCode, nextInput: string) => {
    const next = toValue(nextCountry, nextInput);
    setInput(nextInput);
    setLastValue(next);
    field.handleChange(next);
  };

  return (
    <FieldWrapper {...getWrapperProps(props)}>
      <div className="flex gap-2">
        <Select
          value={country}
          items={items.map((item) => ({
            value: item.value,
            label: item.displayText,
          }))}
          onValueChange={(next) => {
            if (!next || !isSupportedCountry(next)) return;

            setPickedCountry(next);
            update(next, input);
          }}
          disabled={disabled}
        >
          <SelectTrigger
            aria-label={t("form.fields.phone.country.text")}
            className="w-32 shrink-0"
            aria-invalid={formError}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Input
          {...controlProps}
          type="tel"
          autoComplete="tel-national"
          inputMode="tel"
          placeholder={placeholder ? t(placeholder) : undefined}
          value={input}
          onBlur={field.handleBlur}
          onChange={(event) => {
            const text = event.target.value;
            // A pasted `+44 …` picks its own country
            const typedCountry = text.trim().startsWith("+")
              ? parsePhoneNumberFromString(text)?.country
              : undefined;
            if (typedCountry) setPickedCountry(typedCountry);
            update(typedCountry ?? country, text);
          }}
          disabled={disabled}
          className="w-full"
        />
      </div>
    </FieldWrapper>
  );
}
