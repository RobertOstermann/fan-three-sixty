import type { AppHotkeyId, Hotkey } from "@tanstack/react-hotkeys";
import {
  isHotkeySequence,
  useAppHotkeys,
  useFormatForDisplay,
} from "@tanstack/react-hotkeys";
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
      hotkey: Hotkey;
      shortcut?: never;
    }
);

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

  const steps = isHotkeySequence(hotkey) ? hotkey : [hotkey];

  return (
    <span className={cn("inline-flex items-center gap-1", props.className)}>
      {steps.map((step, index) => (
        <KbdGroup key={index}>
          {formatForDisplay(step, { parts: true }).map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </KbdGroup>
      ))}
    </span>
  );
}
