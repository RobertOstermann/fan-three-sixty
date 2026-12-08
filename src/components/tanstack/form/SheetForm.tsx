import { cn } from "cn";

import { useFormContext } from "@/helper/tanstack/tanstackFormContext";

const GAP_CLASSES = {
  2: "gap-2",
  4: "gap-4",
  6: "gap-6",
  8: "gap-8",
} as const;

type Props = {
  /**
   * The space between the form's fields and sections
   *
   * @default 4
   */
  gap?: keyof typeof GAP_CLASSES;
  /**
   * Shown below the scrolling fields, usually `form.SheetFormFooter`. Put
   * dialogs the form opens (address suggestions, a nested create dialog) here
   * too, after the footer.
   */
  footer: React.ReactNode;
  /** The form's fields, which scroll while the footer stays in place */
  children: React.ReactNode;
};

/**
 * The shell of a form in a `FormSheet`: a `<form>` that fills the sheet and
 * submits the form, its fields in a padded area that scrolls, and the footer
 * pinned below them. Render it as `form.SheetForm`, inside the form's
 * `form.AppForm`. The submit doesn't reach a form this one is nested in.
 */
export function SheetForm(props: Props) {
  const { gap = 4, footer, children } = props;

  const form = useFormContext();

  return (
    // eslint-disable-next-line react/forbid-elements
    <form
      className="flex flex-1 flex-col overflow-hidden"
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void form.handleSubmit();
      }}
    >
      <div
        className={cn(
          "flex flex-1 flex-col overflow-y-auto p-4",
          GAP_CLASSES[gap],
        )}
      >
        {children}
      </div>
      {footer}
    </form>
  );
}
