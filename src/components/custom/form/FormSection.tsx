import type { ReactNode } from "react";
import { cn } from "cn";
import type { LucideIcon } from "lucide-react";
import { InfoIcon } from "lucide-react";

import { Typography } from "@/components/custom/Typography";
import { Separator } from "@/components/shadcn/ui/separator";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/shadcn/ui/tooltip";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

type SectionSize = "lg" | "md" | "sm" | "eyebrow";

const HEADING_CLASSES: Record<SectionSize, string> = {
  lg: "text-lg font-semibold",
  md: "font-semibold",
  sm: "text-sm font-medium",
  eyebrow:
    "text-xs font-semibold tracking-wide text-muted-foreground uppercase",
};

/** The space between the title and its divider. */
const HEADING_GAPS: Record<SectionSize, string> = {
  lg: "gap-4",
  md: "gap-2",
  sm: "gap-2",
  eyebrow: "gap-3",
};

const SECTION_GAPS: Record<SectionSize, string> = {
  lg: "gap-4",
  md: "gap-3",
  sm: "gap-2",
  eyebrow: "gap-3",
};

type SectionHeadingProps = {
  title: TranslationKey;
  /**
   * `lg` for edit sheets, `md` for wizard steps, `sm` for sections inside a
   * dense form, `eyebrow` for a small uppercase label over read-only details.
   *
   * @default "lg"
   */
  size?: SectionSize;
  /** Explains the section in a tooltip on an info icon beside the title. */
  hint?: TranslationKey;
  /** A numbered badge before the title, as in a wizard's review */
  step?: number;
  /** After the divider, such as the section's edit button */
  action?: ReactNode;
  className?: string;
};

/**
 * A section title with a divider after it, and optionally an action at the end.
 * Use it on its own when the section's fields aren't wrapped, otherwise use
 * {@link FormSection}.
 */
export function SectionHeading(props: SectionHeadingProps) {
  const { title, size = "lg", hint, step, action, className } = props;

  const { t } = useTranslation();

  return (
    <div className={cn("flex items-center", HEADING_GAPS[size], className)}>
      {step !== undefined && (
        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
          {step}
        </span>
      )}
      <Typography
        as="h3"
        className={cn("min-w-0 truncate", HEADING_CLASSES[size])}
        text={title}
      />
      {hint && (
        <Tooltip>
          <TooltipTrigger
            aria-label={t(hint)}
            className="shrink-0 text-muted-foreground"
          >
            <InfoIcon className="size-4" />
          </TooltipTrigger>
          <TooltipContent className="max-w-xs">
            <Typography text={hint} />
          </TooltipContent>
        </Tooltip>
      )}
      <Separator className="flex-1 data-[orientation=horizontal]:w-auto" />
      {action}
    </div>
  );
}

type FormSectionProps = React.PropsWithChildren<
  Pick<SectionHeadingProps, "title" | "size"> & {
    /** Lays the fields out in two columns from `md` up. */
    columns?: boolean;
    /** Classes for the fields' container, e.g. `md:grid-cols-3` with `columns`. */
    className?: string;
  }
>;

/** A titled section of a form: a {@link SectionHeading} and its fields. */
export function FormSection(props: FormSectionProps) {
  const { title, size = "lg", columns = false, className, children } = props;

  return (
    <section className={cn("flex flex-col", SECTION_GAPS[size])}>
      <SectionHeading title={title} size={size} />
      <div
        className={cn(
          columns
            ? "grid gap-x-6 gap-y-2 md:grid-cols-2"
            : cn("flex flex-col", SECTION_GAPS[size]),
          className,
        )}
      >
        {children}
      </div>
    </section>
  );
}

/** Padding for a switch row inside a `FeatureGroup` card */
export const FEATURE_ROW = "px-4 py-3";

type FeatureGroupProps = React.PropsWithChildren<
  | { title: TranslationKey; icon: LucideIcon }
  | { title?: undefined; icon?: undefined }
>;

/**
 * A card of related feature switches, with a divider between rows. Given a
 * `title` and `icon`, it gets an icon header.
 */
export function FeatureGroup(props: FeatureGroupProps) {
  const { title, icon: Icon, children } = props;

  return (
    <div className="overflow-hidden rounded-xl border bg-card shadow-xs">
      {title && Icon && (
        <div className="flex items-center gap-3 border-b bg-muted/40 px-4 py-3">
          <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Icon className="size-4" />
          </div>
          <Typography as="h4" className="font-medium" text={title} />
        </div>
      )}
      <div className="flex flex-col divide-y">{children}</div>
    </div>
  );
}
