import type { Hotkey } from "@tanstack/react-hotkeys";
import { cn } from "cn";
import { RotateCcw, X } from "lucide-react";

import { ShortcutKeys } from "@/components/custom/ShortcutKeys";
import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";
import { useTranslation } from "@/i18n/hooks";

export type ShortcutRecorderButtonProps = {
  /** What the shortcut runs, already translated, for the button's label */
  actionLabel: string;
  hotkey: Hotkey | undefined;
  isRecording: boolean;
  onToggleRecording: () => void;
  onCancelRecording: () => void;
  /** Resets a rebound app hotkey, or removes a shortcut */
  clear?: { icon: "reset" | "remove"; onClear: () => void };
  className?: string;
  /** For the button inside a form field, e.g. from `useFieldControlProps` */
  id?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

/**
 * Shows a shortcut's keys, and records new ones when selected, with a button
 * beside it that resets or removes it. The caller owns the recorder (see
 * `useHotkeyRecorder`); recording stops when the button loses focus.
 */
export function ShortcutRecorderButton(props: ShortcutRecorderButtonProps) {
  const {
    actionLabel,
    hotkey,
    isRecording,
    onToggleRecording,
    onCancelRecording,
    clear,
    className,
    id,
    "aria-describedby": ariaDescribedBy,
    "aria-invalid": ariaInvalid,
  } = props;

  const { t } = useTranslation();
  const clearLabel =
    clear?.icon === "reset"
      ? t("components.keyboard_shortcuts.reset")
      : t("components.keyboard_shortcuts.remove");

  return (
    <div className={cn("flex shrink-0 items-center gap-1", className)}>
      {clear && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8"
          aria-label={clearLabel}
          title={clearLabel}
          onClick={clear.onClear}
        >
          {clear.icon === "reset" ? <RotateCcw /> : <X />}
        </Button>
      )}
      <Button
        id={id}
        type="button"
        variant={isRecording ? "default" : "outline"}
        size="sm"
        className="min-w-24"
        aria-label={t("components.keyboard_shortcuts.change", {
          action: actionLabel,
        })}
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid}
        onClick={onToggleRecording}
        onBlur={() => isRecording && onCancelRecording()}
      >
        {isRecording ? (
          <Typography text="components.keyboard_shortcuts.recording" />
        ) : hotkey ? (
          <ShortcutKeys hotkey={hotkey} />
        ) : (
          <Typography
            className="text-muted-foreground"
            text="components.keyboard_shortcuts.not_set"
          />
        )}
      </Button>
    </div>
  );
}
