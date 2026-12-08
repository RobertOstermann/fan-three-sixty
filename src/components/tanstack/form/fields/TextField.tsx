import { cn } from "cn";

import { PasswordInput } from "@/components/shadcn/ui/custom/password-input";
import { Input } from "@/components/shadcn/ui/input";
import type { FieldWrapperProps } from "@/components/tanstack/form/FieldWrapper";
import {
  FieldWrapper,
  getWrapperProps,
} from "@/components/tanstack/form/FieldWrapper";
import { useFieldControlProps } from "@/components/tanstack/form/utilities/useFieldControlProps";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

export type TextFieldProps = {
  placeholder?: TranslationKey;
  inputProps?: Omit<React.ComponentProps<"input">, "placeholder">;
  /** Shown inside the input's end, such as a status icon */
  adornment?: React.ReactNode;
} & FieldWrapperProps;

/** A single-line text field. */
export function TextField(props: TextFieldProps) {
  return <TextInputField {...props} password={false} />;
}

/** A text field whose value is hidden until the user shows it. */
export function PasswordField(props: TextFieldProps) {
  return <TextInputField {...props} password />;
}

function TextInputField(props: TextFieldProps & { password: boolean }) {
  const {
    placeholder,
    inputProps,
    adornment,
    hasError = false,
    password,
  } = props;

  const { t } = useTranslation();
  const { field, controlProps } = useFieldControlProps<string>(hasError);

  const InputComponent = password ? PasswordInput : Input;

  return (
    <FieldWrapper {...getWrapperProps(props)}>
      <div className="relative">
        <InputComponent
          {...controlProps}
          placeholder={placeholder ? t(placeholder) : undefined}
          {...inputProps}
          value={field.state.value ?? ""}
          onBlur={field.handleBlur}
          onChange={(e) => field.handleChange(e.target.value)}
          className={cn("w-full", adornment && "pe-9")}
        />
        {adornment && (
          <span className="absolute inset-e-3 top-1/2 flex -translate-y-1/2">
            {adornment}
          </span>
        )}
      </div>
    </FieldWrapper>
  );
}
