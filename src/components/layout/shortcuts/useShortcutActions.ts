import { createContext, useContext } from "react";
import type { AppHotkeyId } from "@tanstack/react-hotkeys";
import type { LinkOptions } from "@tanstack/react-router";

import type { TranslationKey } from "@/i18n/constants";

/**
 * A page or action users can give a shortcut. Its `id` is the key the shortcut
 * is stored under, so don't rename one.
 */
export type ShortcutAction = {
  id: string;
  label: TranslationKey;
  /** Interpolation values for `label`, already translated */
  labelOptions?: Record<string, string>;
  /** An app hotkey that already does this, so it's rebound under General */
  shortcut?: AppHotkeyId;
} & (
  | { link: LinkOptions; run?: never }
  | { run: () => void | Promise<void>; link?: never }
);

export type ShortcutActionGroup = {
  id: string;
  heading: TranslationKey;
  actions: ShortcutAction[];
};

export const ShortcutActionsContext = createContext<
  ShortcutActionGroup[] | undefined
>(undefined);

/** The current view's actions, from `ShortcutActionsProvider` */
export function useShortcutActions() {
  const value = useContext(ShortcutActionsContext);
  if (!value) {
    throw new Error(
      "useShortcutActions must be used inside a ShortcutActionsProvider",
    );
  }

  return value;
}
