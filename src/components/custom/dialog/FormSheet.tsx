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

/** One step of a multi-step `FormSheet`. */
export type FormSheetStep<TStep extends string = string> = {
  id: TStep;
  /**
   * The step's name in the progress bar under the header. Steps without one
   * aren't in the bar, and the bar is hidden while they're shown.
   */
  label?: TranslationKey;
  /** Hides the sheet's header on this step, e.g. on a completion screen */
  hideHeader?: boolean;
};

/** What a multi-step `FormSheet` hands its children, on top of the handlers */
export type FormSheetStepHandlers<TStep extends string = string> = {
  /** The step shown. Each opening starts again from `initialStep`. */
  step: TStep;
  setStep: (step: TStep) => void;
  /**
   * Closes the sheet, asking first if there are unsaved changes. For a cancel
   * button that isn't a `SheetClose`.
   */
  onCancel: () => void;
};

type Props<TStep extends string> = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: TranslationKey;
  /** Interpolation values for `title` */
  titleOptions?: React.ComponentProps<typeof Typography>["textOptions"];
  /** Shown next to the title, e.g. an "Editing" badge */
  badge?: React.ReactNode;
  /** Shown under the title, e.g. the name of the record being edited */
  description?: React.ReactNode;
  /** Passed on to `DiscardChangesDialog` */
  discardDescription?: TranslationKey;
  /** Classes for `SheetContent`, usually its width (`sm:max-w-2xl`) */
  className?: string;
  /** Shows `skeleton` instead of the form while the form's data loads */
  isLoading?: boolean;
  /** @default <FormSkeleton /> */
  skeleton?: React.ReactNode;
  /**
   * Shown instead of the form when truthy, e.g. when its data couldn't load, so
   * `error={!record && <Message />}` works
   */
  error?: React.ReactNode;
  /**
   * Makes it a multi-step sheet. The children get the current `step` and render
   * that step; labelled steps show a progress bar.
   */
  steps?: readonly FormSheetStep<TStep>[];
  /** @default The first of `steps` */
  initialStep?: NoInfer<TStep>;
  /** Renders the form, given the handlers that close and guard the sheet */
  children: (
    handlers: FormSheetHandlers & FormSheetStepHandlers<TStep>,
  ) => React.ReactNode;
};

/**
 * The side sheet that holds a create or edit form. Closing it with unsaved
 * changes asks for confirmation first (`useDiscardChanges`), and a click on the
 * backdrop doesn't close it. The form is mounted again each time the sheet
 * opens, so it always starts from fresh values (and the first step), and stays
 * mounted while the sheet animates closed.
 *
 * Keep whatever the form edits (a uid, a row) set after closing, so the content
 * doesn't empty out during the exit animation. A form whose default values come
 * from query data should read them once (`const [defaultValues] = useState(()
 * => ...)`), so a background refetch doesn't reset it while it's open.
 *
 * For a wizard, pass `steps` and render `step` in the children. The steps keep
 * their own footers, so each can offer Back, Next, or Cancel (`onCancel`).
 *
 * @example
 *   <FormSheet
 *     open={open}
 *     onOpenChange={onOpenChange}
 *     title={prefix("title")}
 *     className="sm:max-w-2xl"
 *     isLoading={isPending}
 *   >
 *     {(handlers) => client && <ClientForm client={client} {...handlers} />}
 *   </FormSheet>;
 *
 * @example
 *   <FormSheet
 *     open={open}
 *     onOpenChange={onOpenChange}
 *     title={prefix("title")}
 *     steps={[
 *       { id: "details", label: prefix("steps.details") },
 *       { id: "done", hideHeader: true },
 *     ]}
 *   >
 *     {({ step, setStep, ...handlers }) =>
 *       step === "details" ? (
 *         <DetailsStep onNext={() => setStep("done")} {...handlers} />
 *       ) : (
 *         <Done onClose={handlers.onSaved} />
 *       )
 *     }
 *   </FormSheet>;
 */
export function FormSheet<TStep extends string = string>(props: Props<TStep>) {
  const { open, onOpenChange, discardDescription, className } = props;

  const discardChanges = useDiscardChanges({
    onOpenChange,
    description: discardDescription,
  });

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
            onCancel: () => discardChanges.onOpenChange(false),
          }}
        />
        <DiscardChangesDialog {...discardChanges.dialogProps} />
      </SheetContent>
    </Sheet>
  );
}

/** The header and content of one opening, so the step resets with it */
function FormSheetBody<TStep extends string>(
  props: Props<TStep> & {
    handlers: FormSheetHandlers & { onCancel: () => void };
  },
) {
  const {
    title,
    titleOptions,
    badge,
    description,
    isLoading = false,
    skeleton = <FormSkeleton />,
    error,
    steps = [],
    initialStep,
    children,
    handlers,
  } = props;

  const [step, setStep] = useState(
    () => initialStep ?? steps[0]?.id ?? ("" as TStep),
  );
  const current = steps.find((item) => item.id === step);

  return (
    <>
      {!current?.hideHeader && (
        <SheetHeader>
          <div className="flex items-center gap-2 pe-6">
            <SheetTitle>
              <Typography text={title} textOptions={titleOptions} />
            </SheetTitle>
            {badge}
          </div>
          {description && <SheetDescription>{description}</SheetDescription>}
          {current?.label && <StepProgress steps={steps} step={step} />}
        </SheetHeader>
      )}
      {isLoading ? skeleton : error || children({ ...handlers, step, setStep })}
    </>
  );
}

/** A message in place of the form, such as for a record that doesn't exist */
export function FormSheetMessage(props: { text: TranslationKey }) {
  return <Typography className="p-4 text-muted-foreground" text={props.text} />;
}

/** One bar per labelled step, filled up to the current one */
function StepProgress<TStep extends string>(props: {
  steps: readonly FormSheetStep<TStep>[];
  step: TStep;
}) {
  const { steps, step } = props;

  const labelled = steps.filter((item) => item.label);
  const currentIndex = labelled.findIndex((item) => item.id === step);

  return (
    <ol
      className="mt-2 grid gap-2"
      style={{
        gridTemplateColumns: `repeat(${labelled.length}, minmax(0, 1fr))`,
      }}
    >
      {labelled.map((item, index) => (
        <li
          key={item.id}
          className="flex flex-col gap-1"
          aria-current={item.id === step ? "step" : undefined}
        >
          {item.label && (
            <Typography className="text-sm font-medium" text={item.label} />
          )}
          <span
            className={cn(
              "h-2 rounded-full",
              index <= currentIndex ? "bg-primary" : "bg-muted",
            )}
          />
        </li>
      ))}
    </ol>
  );
}
