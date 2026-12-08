import { Input } from "@/components/shadcn/ui/input";
import type { FieldWrapperProps } from "@/components/tanstack/form/FieldWrapper";
import {
  FieldWrapper,
  getWrapperProps,
} from "@/components/tanstack/form/FieldWrapper";
import { useFieldControlProps } from "@/components/tanstack/form/utilities/useFieldControlProps";

type Props = {
  /**
   * Shown under the input as it is, e.g. the timezone the time is in. Plain
   * text rather than a key, since it comes from data.
   */
  description?: string;
  /** The step between selectable times, in seconds. @default 60 */
  step?: number;
  disabled?: boolean;
} & FieldWrapperProps;

/**
 * A time of day, stored as a 24-hour `HH:mm` string. Uses the browser's time
 * input, so it shows in the user's 12- or 24-hour format.
 */
export function TimeField(props: Props) {
  const { description, step = 60, disabled, hasError = false } = props;

  const { field, controlProps } = useFieldControlProps<string>(hasError);

  return (
    <FieldWrapper {...getWrapperProps(props)}>
      <Input
        {...controlProps}
        type="time"
        step={step}
        disabled={disabled}
        value={field.state.value ?? ""}
        onBlur={field.handleBlur}
        onChange={(event) => field.handleChange(event.target.value)}
        className="w-full"
      />
      {description && (
        <p className="px-1 text-sm text-muted-foreground">{description}</p>
      )}
    </FieldWrapper>
  );
}
