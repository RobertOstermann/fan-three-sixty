import type React from "react";
import { cn } from "cn";
import type { LucideIcon } from "lucide-react";

import {
  CardAction,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/shadcn/ui/card";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

export type DataCardHeaderOptions = {
  /** The card title */
  label: TranslationKey;
  /** Explains what the card shows, under the title */
  description?: TranslationKey;
  /** The title icon. Leave it out for a title without one */
  icon?: LucideIcon;
  /** Controls beside the title, such as filters */
  component?: React.ReactNode;
};

type Props = {
  header: DataCardHeaderOptions;
  /**
   * `center` for a table's title, `start` for a chart's
   *
   * @default "start"
   */
  align?: "start" | "center";
};

/**
 * The translated title row of a `DataTable` or `DataChart` card: a `text-xl`
 * title with an optional icon, an optional description under it, and controls
 * on the right. Tables center their title; charts align it to the start.
 */
export function DataCardHeader(props: Props) {
  const { header, align = "start" } = props;

  const { t } = useTranslation();

  const Icon = header.icon;

  return (
    <CardHeader className={cn(align === "center" && "text-center")}>
      <CardTitle
        className={cn(
          "flex items-center gap-2 text-xl",
          align === "center" && "justify-center",
        )}
      >
        {Icon && <Icon className="size-5" aria-hidden />}
        {t(header.label)}
      </CardTitle>
      {header.description && (
        <CardDescription>{t(header.description)}</CardDescription>
      )}
      {header.component && <CardAction>{header.component}</CardAction>}
    </CardHeader>
  );
}
