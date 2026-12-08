import type { LucideIcon } from "lucide-react";

import type { ButtonProps } from "@/components/shadcn/ui/button";
import { Button } from "@/components/shadcn/ui/button";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

type Props = Omit<
  ButtonProps,
  "children" | "size" | "aria-label" | "title" | "status" | "statusContent"
> & {
  icon: LucideIcon;
  /** The button's accessible name, also shown as its tooltip */
  label: TranslationKey;
};

/**
 * A button that only shows an icon, such as a table row's edit or delete
 * button. `label` names it for screen readers and on hover. Other props go to
 * `Button`, so it also works as a `render` element or a link.
 *
 * @default variant "ghost"
 */
export function IconButton(props: Props) {
  const { icon: Icon, label, variant = "ghost", ...rest } = props;

  const { t } = useTranslation();

  return (
    <Button
      variant={variant}
      size="icon"
      aria-label={t(label)}
      title={t(label)}
      {...rest}
    >
      <Icon />
    </Button>
  );
}
