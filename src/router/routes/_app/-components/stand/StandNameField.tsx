import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckIcon, LoaderCircleIcon, XIcon } from "lucide-react";

import { Typography } from "@/components/custom/Typography";
import { TextField } from "@/components/tanstack/form/fields/TextField";
import { useFieldContext } from "@/helper/tanstack/tanstackFormContext";
import { useTRPC } from "@/helper/trpc";
import type { TranslationKey } from "@/i18n/constants";
import { NAME_TAKEN } from "@/server/stands/standSchema";

type Stand = { id: number; name: string } | undefined;

/** Whether there is a new name to look up. A change of case is not one. */
const isNewName = (name: string, stand: Stand) =>
  name.trim() !== "" && name.trim().toLowerCase() !== stand?.name.toLowerCase();

/**
 * The toast for a failed save: the name is taken, which the server checks
 * again, or `otherwise`.
 */
export const saveErrorText = (
  error: { message: string },
  otherwise: TranslationKey,
): TranslationKey =>
  error.message === NAME_TAKEN ? "pages.admin.form.name_taken" : otherwise;

/** Field validators that look the name up once typing pauses */
export function useStandNameValidators(stand: Stand) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  return {
    onChangeAsyncDebounceMs: 400,
    onChangeAsync: async ({
      value,
    }: {
      value: string;
    }): Promise<TranslationKey | undefined> => {
      if (!isNewName(value, stand)) return undefined;

      const isAvailable = await queryClient
        .fetchQuery(
          trpc.stands.isNameAvailable.queryOptions(
            { name: value.trim(), standId: stand?.id },
            { staleTime: 0 },
          ),
        )
        // Saving checks again, so a failed lookup doesn't block the form
        .catch(() => true);

      return isAvailable ? undefined : "pages.admin.form.name_taken";
    },
  };
}

/** The stand name input, showing whether the name can be used */
export function StandNameField({ stand }: { stand: Stand }) {
  const field = useFieldContext<string>();
  const trpc = useTRPC();

  const name = field.state.value;
  // Reads the validator's result without requesting it again
  const { data: isAvailable } = useQuery(
    trpc.stands.isNameAvailable.queryOptions(
      { name: name.trim(), standId: stand?.id },
      { enabled: false },
    ),
  );

  const status = !isNewName(name, stand)
    ? undefined
    : field.state.meta.isValidating
      ? "checking"
      : field.state.meta.errors.length > 0
        ? "taken"
        : isAvailable
          ? "available"
          : undefined;

  return (
    <TextField
      label="pages.admin.form.name"
      required
      adornment={
        status === "checking" ? (
          <span>
            <LoaderCircleIcon
              aria-hidden
              className="size-4 animate-spin text-muted-foreground"
            />
            <Typography
              className="sr-only"
              text="pages.admin.form.name_checking"
            />
          </span>
        ) : status === "taken" ? (
          <span>
            <XIcon aria-hidden className="size-4 text-destructive" />
            <Typography
              className="sr-only"
              text="pages.admin.form.name_taken"
            />
          </span>
        ) : status === "available" ? (
          <span>
            <CheckIcon aria-hidden className="size-4 text-green-600" />
            <Typography
              className="sr-only"
              text="pages.admin.form.name_available"
            />
          </span>
        ) : undefined
      }
    />
  );
}
