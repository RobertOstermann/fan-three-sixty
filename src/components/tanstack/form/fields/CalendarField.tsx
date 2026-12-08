import type { Matcher } from "@daypicker/react";
import { cn } from "cn";
import { parseISO } from "date-fns";

import { Calendar } from "@/components/shadcn/ui/calendar";
import type { FieldWrapperProps } from "@/components/tanstack/form/FieldWrapper";
import {
  FieldWrapper,
  getWrapperProps,
} from "@/components/tanstack/form/FieldWrapper";
import { useFieldControlProps } from "@/components/tanstack/form/utilities/useFieldControlProps";
import { toIsoDate } from "@/helper/date/date";

type Props = {
  disabled?: Matcher | Matcher[];
  startMonth?: Date;
  endMonth?: Date;
  captionLayout?: "dropdown" | "label" | "dropdown-months" | "dropdown-years";
} & FieldWrapperProps;

/** A date picked from an always-open calendar. The value is an ISO date. */
export function CalendarField(props: Props) {
  const {
    disabled,
    startMonth,
    endMonth,
    captionLayout = "dropdown",
    hasError = false,
  } = props;

  const { field, ids, formError } = useFieldControlProps<string>(hasError);

  return (
    <FieldWrapper {...getWrapperProps(props)} labelActivatesField={false}>
      <Calendar
        id={ids.id}
        aria-describedby={ids.errorId}
        className={cn(
          "w-fit rounded-md border bg-card shadow-sm",
          formError && "border-destructive",
        )}
        mode="single"
        selected={field.state.value ? parseISO(field.state.value) : undefined}
        onSelect={(value) => {
          if (value) field.handleChange(toIsoDate(value));
        }}
        captionLayout={captionLayout}
        disabled={disabled}
        startMonth={startMonth}
        endMonth={endMonth}
      />
    </FieldWrapper>
  );
}
