import { createFormHook } from "@tanstack/react-form";

import { ComboboxField } from "@/components/tanstack/form/fields/ComboboxField";
import { NumberField } from "@/components/tanstack/form/fields/NumberField";
import { SelectField } from "@/components/tanstack/form/fields/SelectField";
import { SwitchField } from "@/components/tanstack/form/fields/SwitchField";
import {
  PasswordField,
  TextField,
} from "@/components/tanstack/form/fields/TextField";
import { SheetForm } from "@/components/tanstack/form/SheetForm";
import { SheetFormFooter } from "@/components/tanstack/form/SheetFormFooter";
import { SubmitButton } from "@/components/tanstack/form/SubmitButton";
import {
  fieldContext,
  formContext,
} from "@/helper/tanstack/tanstackFormContext";

export const { useAppForm, withForm, withFieldGroup } = createFormHook({
  fieldComponents: {
    ComboboxField,
    NumberField,
    SelectField,
    SwitchField,
    TextField,
    PasswordField,
  },
  formComponents: {
    SheetForm,
    SheetFormFooter,
    SubmitButton,
  },
  fieldContext,
  formContext,
});
