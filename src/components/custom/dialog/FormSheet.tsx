import { useState } from "react";
import { cn } from "cn";

import { DiscardChangesDialog } from "@/components/custom/dialog/DiscardChangesDialog";
import { useDiscardChanges } from "@/components/custom/dialog/useDiscardChanges";
import { FormSkeleton } from "@/components/custom/FormSkeleton";
import { Typography } from "@/components/custom/Typography";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/shadcn/ui/sheet";
import type { TranslationKey } from "@/i18n/constants";

export type FormSheetHandlers = {
  /** Closes the sheet without asking; call it once the form has saved */
  onSaved: () => void;
  /** Reports whether the form has unsaved changes */
  onDirtyChange: (isDirty: boolean) => void;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: TranslationKey;
  /** Interpolation values for `title` */
  titleOptions?: React.ComponentProps<typeof Typography>["textOptions"];
  /** Shown under the title, e.g. the name of the record being edited */
  description?: React.ReactNode;
  /** Classes for `SheetContent`, usually its width (`sm:max-w-2xl`) */
  className?: string;
  /** Shows a skeleton instead of the form while the form's data loads */
  isLoading?: boolean;
  /**
   * Shown instead of the form when truthy, e.g. when its data couldn't load, so
   * `error={!record && <Message />}` works
   */
  error?: React.ReactNode;
  /** Renders the form, given the handlers that close and guard the sheet */
  children: (handlers: FormSheetHandlers) => React.ReactNode;
};

/**
 * The side sheet that holds a create or edit form. Closing it with unsaved
 * changes asks for confirmation first (`useDiscardChanges`), and a click on the
 * backdrop doesn't close it. The form is mounted again each time the sheet
 * opens, so it always starts from fresh values, and stays mounted while the
 * sheet animates closed.
 *
 * Keep whatever the form edits set after closing (`useLastDefined`), so the
 * content doesn't empty out during the exit animation. A form whose default
 * values come from query data should read them once (`const [defaultValues] =
 * useState(() => ...)`), so a background refetch doesn't reset it while it's
 * open.
 *
 * @example
 *   <FormSheet
 *     open={open}
 *     onOpenChange={onOpenChange}
 *     title="pages.example.title"
 *     isLoading={isPending}
 *   >
 *     {(handlers) => record && <RecordForm record={record} {...handlers} />}
 *   </FormSheet>;
 */
export function FormSheet(props: Props) {
  const { open, onOpenChange, className } = props;

  const discardChanges = useDiscardChanges({ onOpenChange });

  // A new key per opening resets the form, without unmounting it on close
  const [session, setSession] = useState(0);
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setSession((value) => value + 1);
  }

  return (
    <Sheet
      open={open}
      onOpenChange={discardChanges.onOpenChange}
      disablePointerDismissal
    >
      <SheetContent className={cn("sm:max-w-xl", className)}>
        <FormSheetBody
          key={session}
          {...props}
          handlers={{
            onSaved: discardChanges.close,
            onDirtyChange: discardChanges.setIsDirty,
          }}
        />
        <DiscardChangesDialog {...discardChanges.dialogProps} />
      </SheetContent>
    </Sheet>
  );
}

/** The header and content of one opening */
function FormSheetBody(props: Props & { handlers: FormSheetHandlers }) {
  const {
    title,
    titleOptions,
    description,
    isLoading = false,
    error,
    children,
    handlers,
  } = props;

  return (
    <>
      <SheetHeader>
        <SheetTitle className="pe-6">
          <Typography text={title} textOptions={titleOptions} />
        </SheetTitle>
        {description && <SheetDescription>{description}</SheetDescription>}
      </SheetHeader>
      {isLoading ? <FormSkeleton /> : error || children(handlers)}
    </>
  );
}

/** A message in place of the form, such as for a record that doesn't exist */
export function FormSheetMessage(props: { text: TranslationKey }) {
  return <Typography className="p-4 text-muted-foreground" text={props.text} />;
}
