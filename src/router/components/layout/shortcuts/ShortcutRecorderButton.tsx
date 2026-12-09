import type { AppHotkeyBinding } from "@tanstack/react-hotkeys";
import { cn } from "cn";
import { RotateCcw, X } from "lucide-react";

import { IconButton } from "@/components/custom/button/IconButton";
import { ShortcutKeys } from "@/components/custom/ShortcutKeys";
import { Typography } from "@/components/custom/Typography";
import { Button } from "@/components/shadcn/ui/button";

export type ShortcutRecorderButtonProps = {
  /** What the shortcut runs, already translated, for the button's label */
  actionLabel: string;
  hotkey: NonNullable<AppHotkeyBinding> | undefined;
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

  return (
    <div className={cn("flex shrink-0 items-center gap-1", className)}>
      {clear && (
        <IconButton
          type="button"
          icon={clear.icon === "reset" ? RotateCcw : X}
          label={
            clear.icon === "reset"
              ? "components.keyboard_shortcuts.reset"
              : "components.keyboard_shortcuts.remove"
          }
          className="size-8"
          onClick={clear.onClear}
        />
      )}
      <Button
        id={id}
        type="button"
        variant={isRecording ? "default" : "outline"}
        size="sm"
        className="min-w-24"
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid}
        onClick={onToggleRecording}
        onBlur={() => isRecording && onCancelRecording()}
      >
        <Typography
          className="sr-only"
          text="components.keyboard_shortcuts.change"
          textOptions={{ action: actionLabel }}
        />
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
