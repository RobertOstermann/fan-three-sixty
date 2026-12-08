import { cn } from "cn";

import { Separator } from "@/components/shadcn/ui/separator";
import type { TranslationKey } from "@/i18n/constants";
import { useTranslation } from "@/i18n/hooks";

type Props = {
  containerClassName?: string;
  labelClassName?: string;
  label?: TranslationKey;
};

export function Divider({ containerClassName, labelClassName, label }: Props) {
  const { t } = useTranslation();

  if (!label) {
    return (
      <div className={cn("flex w-full items-center", containerClassName)}>
        <Separator className="flex-1" />
      </div>
    );
  }

  return (
    <div className={cn("flex w-full items-center", containerClassName)}>
      <Separator className="flex-1" />
      <span
        className={cn("mx-4 text-sm text-muted-foreground", labelClassName)}
      >
        {t(label)}
      </span>
      <Separator className="flex-1" />
    </div>
  );
}
