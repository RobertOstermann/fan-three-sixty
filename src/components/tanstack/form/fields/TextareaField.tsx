import type { ReactNode } from "react";
import { useRef } from "react";
import { useHotkey } from "@tanstack/react-hotkeys";
import { cn } from "cn";

import { Textarea } from "@/components/shadcn/ui/textarea";
import type { FieldWrapperProps } from "@/components/tanstack/form/FieldWrapper";
import {
  FieldWrapper,
  getWrapperProps,
} from "@/components/tanstack/form/FieldWrapper";
import { useFieldControlProps } from "@/components/tanstack/form/utilities/useFieldControlProps";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

type Props = {
  placeholder?: TranslationKey;
  textareaProps?: Omit<React.ComponentProps<"textarea">, "placeholder" | "ref">;
  /**
   * Content shown inside the field on the right, vertically centered, such as
   * an icon `form.SubmitButton`.
   */
  right?: ReactNode;
  /**
   * Submits the form on Ctrl+Enter (Cmd+Enter on macOS) while the field has
   * focus. Enter still adds a new line.
   */
  submitOnModEnter?: boolean;
} & FieldWrapperProps;

/** A multi-line text field. */
export function TextareaField(props: Props) {
  const {
    placeholder,
    textareaProps,
    right,
    submitOnModEnter = false,
    hasError = false,
  } = props;

  const { t } = useTranslation();
  const { field, controlProps } = useFieldControlProps<string>(hasError);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useHotkey("Mod+Enter", () => field.form.handleSubmit(), {
    target: textareaRef,
    enabled: submitOnModEnter,
  });

  return (
    <FieldWrapper {...getWrapperProps(props)}>
      <div className="relative">
        <Textarea
          ref={textareaRef}
          {...controlProps}
          placeholder={placeholder ? t(placeholder) : undefined}
          {...textareaProps}
          value={field.state.value ?? ""}
          onBlur={field.handleBlur}
          onChange={(e) => field.handleChange(e.target.value)}
          className={cn("w-full", right && "pe-12", textareaProps?.className)}
        />
        {right && (
          <div className="absolute inset-y-0 inset-e-1.5 flex items-center">
            {right}
          </div>
        )}
      </div>
    </FieldWrapper>
  );
}
