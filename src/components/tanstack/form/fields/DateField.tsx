import { useState } from "react";
import type { Matcher } from "@daypicker/react";
import { cn } from "cn";
import { parseISO } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { Button } from "@/components/shadcn/ui/button";
import { Calendar } from "@/components/shadcn/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/shadcn/ui/popover";
import type { FieldWrapperProps } from "@/components/tanstack/form/FieldWrapper";
import {
  FieldWrapper,
  getWrapperProps,
} from "@/components/tanstack/form/FieldWrapper";
import { useFieldControlProps } from "@/components/tanstack/form/utilities/useFieldControlProps";
import { toIsoDate } from "@/helper/date/date";
import { useTranslation } from "@/i18n/hooks";

type Props = {
  disabled?: Matcher | Matcher[];
  startMonth?: Date;
  endMonth?: Date;
  captionLayout?: "dropdown" | "label" | "dropdown-months" | "dropdown-years";
} & FieldWrapperProps;

export function DateField(props: Props) {
  const {
    disabled,
    startMonth,
    endMonth,
    captionLayout = "dropdown",
    className,
    labelClassName,
    hasError = false,
  } = props;

  const { t, language } = useTranslation();
  const { field, controlProps } = useFieldControlProps<string>(hasError);
  const [open, setOpen] = useState(false);

  return (
    <FieldWrapper
      {...getWrapperProps(props)}
      className={cn("gap-2", className)}
      labelClassName={cn("px-1", labelClassName)}
      labelActivatesField={false}
    >
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <Button
              variant="input"
              {...controlProps}
              className="w-full justify-between font-normal"
            />
          }
        >
          {field.state.value ? (
            new Intl.DateTimeFormat(language, { dateStyle: "long" }).format(
              parseISO(field.state.value),
            )
          ) : (
            <span className="text-muted-foreground">
              {t("components.form.pick_date")}
            </span>
          )}
          <CalendarIcon className="ms-auto size-4 opacity-50" />
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={
              field.state.value ? parseISO(field.state.value) : undefined
            }
            onSelect={(value) => {
              setOpen(false);

              return value ? field.handleChange(toIsoDate(value)) : null;
            }}
            captionLayout={captionLayout}
            disabled={disabled}
            startMonth={startMonth}
            endMonth={endMonth}
          />
        </PopoverContent>
      </Popover>
    </FieldWrapper>
  );
}
