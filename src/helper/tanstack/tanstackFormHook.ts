import { createFormHook } from "@tanstack/react-form";

import { CalendarField } from "@/components/tanstack/form/fields/CalendarField";
import { CheckboxField } from "@/components/tanstack/form/fields/CheckboxField";
import { ComboboxField } from "@/components/tanstack/form/fields/ComboboxField";
import { DateField } from "@/components/tanstack/form/fields/DateField";
import { FileField } from "@/components/tanstack/form/fields/FileField";
import { MultiSelectField } from "@/components/tanstack/form/fields/MultiSelectField";
import { NumberField } from "@/components/tanstack/form/fields/NumberField";
import { PhoneField } from "@/components/tanstack/form/fields/PhoneField";
import { RadioGroupField } from "@/components/tanstack/form/fields/RadioGroupField";
import { SelectField } from "@/components/tanstack/form/fields/SelectField";
import { SwitchField } from "@/components/tanstack/form/fields/SwitchField";
import { TextareaField } from "@/components/tanstack/form/fields/TextareaField";
import {
  PasswordField,
  TextField,
} from "@/components/tanstack/form/fields/TextField";
import { TimeField } from "@/components/tanstack/form/fields/TimeField";
import { SheetForm } from "@/components/tanstack/form/SheetForm";
import { SheetFormFooter } from "@/components/tanstack/form/SheetFormFooter";
import { SubmitButton } from "@/components/tanstack/form/SubmitButton";
import {
  fieldContext,
  formContext,
} from "@/helper/tanstack/tanstackFormContext";

export const { useAppForm, withForm, withFieldGroup } = createFormHook({
  fieldComponents: {
    CalendarField,
    CheckboxField,
    ComboboxField,
    DateField,
    FileField,
    MultiSelectField,
    NumberField,
    RadioGroupField,
    SelectField,
    SwitchField,
    TextareaField,
    TextField,
    TimeField,
    PasswordField,
    PhoneField,
  },
  formComponents: {
    SheetForm,
    SheetFormFooter,
    SubmitButton,
  },
  fieldContext,
  formContext,
});
