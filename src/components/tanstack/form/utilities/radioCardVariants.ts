import { cva } from "class-variance-authority";

/**
 * A selectable card around a radio or checkbox, for a `Label` that wraps the
 * control so the whole card is its click target. The checked card is
 * highlighted, and the card shows the control's keyboard focus and disabled
 * state.
 */
export const radioCardVariants = cva(
  [
    "cursor-pointer gap-3 rounded-lg border bg-background p-3 font-normal shadow-xs transition-colors hover:bg-muted/50",
    "has-data-checked:border-primary has-data-checked:bg-primary/5 has-data-checked:font-medium",
    "has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
    "has-data-disabled:cursor-not-allowed has-data-disabled:opacity-50 has-data-disabled:hover:bg-background",
  ],
  {
    variants: {
      invalid: { true: "border-destructive", false: "" },
    },
    defaultVariants: { invalid: false },
  },
);
