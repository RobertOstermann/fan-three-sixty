import type { AppHotkeyBinding, AppHotkeyId } from "@tanstack/react-hotkeys";
import { useAppHotkeys, useFormatForDisplay } from "@tanstack/react-hotkeys";
import { cn } from "cn";

import { Kbd, KbdGroup } from "@/components/shadcn/ui/kbd";

type Props = {
  className?: string;
} & (
  | {
      /** Shows the app hotkey's current keys, following the user's rebinding */
      shortcut: AppHotkeyId;
      hotkey?: never;
    }
  | {
      /** Shows these keys */
      hotkey: NonNullable<AppHotkeyBinding>;
      shortcut?: never;
    }
);

/** The key labels of each step: one step for a chord, several for a sequence */
function toSteps(parts: string | string[] | string[][]): string[][] {
  if (typeof parts === "string") return [[parts]];

  const sequence = parts.filter((part) => typeof part !== "string");

  return sequence.length > 0
    ? sequence
    : [parts.filter((part) => typeof part === "string")];
}

/**
 * The keys of a keyboard shortcut, e.g. `⌃ B` on macOS and `Ctrl B` elsewhere.
 * Renders nothing for an app hotkey the user unbound.
 */
export function ShortcutKeys(props: Props) {
  const appHotkeys = useAppHotkeys();
  const formatForDisplay = useFormatForDisplay();
  const hotkey = props.shortcut
    ? appHotkeys[props.shortcut].hotkey
    : props.hotkey;

  if (!hotkey) return undefined;

  // A chord gives its key labels, and a sequence gives them for each step
  const parts = formatForDisplay(hotkey, { parts: true });
  const steps = toSteps(parts);

  return (
    <span className={cn("inline-flex items-center gap-1", props.className)}>
      {steps.map((step, index) => (
        <KbdGroup key={index}>
          {step.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </KbdGroup>
      ))}
    </span>
  );
}
