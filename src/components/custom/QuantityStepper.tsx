import { Minus, Plus } from "lucide-react";

import { Button } from "@/components/shadcn/ui/button";
import { useTranslation } from "@/i18n/hooks";

/** Buttons to raise or lower a count, which are easy to tap on a phone */
export function QuantityStepper(props: {
  value: number;
  max: number;
  /** What is being counted, for the buttons' labels */
  name: string;
  onChange: (value: number) => void;
}) {
  const { value, max, name, onChange } = props;

  const { t } = useTranslation();

  return (
    <div className="flex shrink-0 items-center gap-2">
      <Button
        type="button"
        size="icon"
        variant="outline"
        aria-label={t("components.quantity.decrease", { name })}
        disabled={value <= 0}
        onClick={() => onChange(value - 1)}
      >
        <Minus />
      </Button>
      <span className="w-6 text-center text-sm tabular-nums">{value}</span>
      <Button
        type="button"
        size="icon"
        variant="outline"
        aria-label={t("components.quantity.increase", { name })}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus />
      </Button>
    </div>
  );
}
