import type { ReactNode } from "react";
import { cn } from "cn";

import { Typography } from "@/components/custom/Typography";
import type { TranslationKey } from "@/i18n/constants";

type DetailSize = "sm" | "md" | "eyebrow";

const SIZE_CLASSES: Record<DetailSize, { label: string; value: string }> = {
  sm: { label: "text-sm text-muted-foreground", value: "text-sm font-medium" },
  md: { label: "text-sm text-muted-foreground", value: "" },
  eyebrow: {
    label:
      "text-xs font-semibold tracking-wide text-muted-foreground uppercase",
    value: "",
  },
};

export type ReadOnlyDetailProps = {
  label: TranslationKey;
  /** The value; `children` are used when it's left out */
  value?: ReactNode;
  children?: ReactNode;
  /**
   * `sm` for forms, reviews, and summaries, `md` for profile and summary
   * panels, `eyebrow` for an uppercase label over the value, as in expanded
   * table rows.
   *
   * @default "sm"
   */
  size?: DetailSize;
  /** Cuts the value to one line instead of wrapping it. */
  truncate?: boolean;
  /**
   * Shown when the value is empty (`undefined`, `null`, `false`, or `""`), in
   * place of "-". `null` shows nothing.
   */
  emptyText?: TranslationKey | null;
  /**
   * `row` puts the label beside the value from `sm` up, in a `10rem` column.
   *
   * @default "stacked"
   */
  layout?: "stacked" | "row";
  className?: string;
};

/**
 * A label and its value, inside a `<dl>`. Every labelled value in the app uses
 * it, so an empty value always shows "-" unless `emptyText` says otherwise.
 */
export function ReadOnlyDetail(props: ReadOnlyDetailProps) {
  const {
    label,
    value = props.children,
    size = "sm",
    truncate = false,
    emptyText,
    layout = "stacked",
    className,
  } = props;

  const isEmpty =
    value === undefined || value === null || value === false || value === "";
  const classes = SIZE_CLASSES[size];

  const empty =
    emptyText === undefined ? (
      "-"
    ) : emptyText === null ? null : (
      <Typography text={emptyText} />
    );

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col",
        size === "md" ? "gap-0.5" : "gap-1",
        layout === "row" &&
          "sm:grid sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-4",
        className,
      )}
    >
      <dt className={classes.label}>
        <Typography text={label} />
      </dt>
      <dd
        className={cn(
          classes.value,
          truncate ? "truncate" : "wrap-break-word whitespace-pre-line",
        )}
      >
        {isEmpty ? empty : value}
      </dd>
    </div>
  );
}

type Props = {
  details: Pick<ReadOnlyDetailProps, "label" | "value" | "emptyText">[];
};

/**
 * Values the form shows but doesn't submit, such as the contract's currency or
 * the chosen travel request's participant, in a shaded box.
 */
export function ReadOnlyDetails(props: Props) {
  const { details } = props;

  return (
    <dl className="mb-4 grid grid-cols-1 gap-3 rounded-md border bg-muted/50 p-3 sm:grid-cols-2">
      {details.map((detail) => (
        <ReadOnlyDetail key={detail.label} {...detail} />
      ))}
    </dl>
  );
}
