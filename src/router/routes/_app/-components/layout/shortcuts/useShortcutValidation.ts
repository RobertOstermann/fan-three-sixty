import type {
  AppHotkeyId,
  HotkeyChord,
  HotkeyChordRecorderValidationContext,
} from "@tanstack/react-hotkeys";
import {
  matchesKeyboardEvent,
  useAppHotkeys,
  useCustomHotkeys,
} from "@tanstack/react-hotkeys";

import { useShortcutActions } from "@/router/routes/_app/-components/layout/shortcuts/useShortcutActions";

import { useUserShortcuts } from "@/helper/shortcuts/useUserShortcuts";
import { RESERVED_HOTKEYS } from "@/helper/tanstack/tanstackHotkeys";
import { useTranslation } from "@/i18n/hooks";

/** What a recorded shortcut is for */
export type ShortcutTarget =
  { kind: "app"; id: AppHotkeyId } | { kind: "action"; id: string };

/**
 * Returns a `validate` for `useHotkeyRecorder` that rejects keys the browser
 * keeps and keys an app hotkey, or search action already uses.
 *
 * @returns A function giving `true`, or the translated reason to reject
 */
export function useShortcutValidation() {
  const { t } = useTranslation();
  const appHotkeys = useAppHotkeys();
  const { findConflicts } = useCustomHotkeys();
  const { actionHotkeys } = useUserShortcuts();
  const groups = useShortcutActions();

  const actions = groups.flatMap((group) => group.actions);
  const getActionLabel = (id: string) => {
    const action = actions.find((action) => action.id === id);
    return action
      ? t(action.label, action.labelOptions)
      : t("components.keyboard_shortcuts.action");
  };

  /** The name of whatever else already uses the pressed keys */
  const findConflict = (
    target: ShortcutTarget,
    hotkey: HotkeyChord,
    context: HotkeyChordRecorderValidationContext,
  ) => {
    if (target.kind === "app") {
      const [conflict] = findConflicts(target.id, hotkey, context);
      if (conflict) {
        return conflict.meta?.label ? t(conflict.meta.label) : conflict.id;
      }
    } else {
      const conflict = Object.values(appHotkeys).find(
        (appHotkey) =>
          typeof appHotkey.hotkey === "string" &&
          matchesKeyboardEvent(context.event, appHotkey.hotkey),
      );
      if (conflict) {
        return conflict.meta?.label ? t(conflict.meta.label) : conflict.id;
      }
    }
    const actionConflict = Object.entries(actionHotkeys).find(
      ([id, chord]) =>
        !(target.kind === "action" && target.id === id) &&
        matchesKeyboardEvent(context.event, chord),
    );
    return actionConflict && getActionLabel(actionConflict[0]);
  };

  return (
    target: ShortcutTarget,
    hotkey: HotkeyChord,
    context: HotkeyChordRecorderValidationContext,
  ): true | string => {
    const isReserved = RESERVED_HOTKEYS.some((reserved) =>
      matchesKeyboardEvent(context.event, reserved),
    );
    if (isReserved) return t("components.keyboard_shortcuts.errors.reserved");
    const conflict = findConflict(target, hotkey, context);
    if (!conflict) return true;
    return t("components.keyboard_shortcuts.errors.in_use", {
      action: conflict,
    });
  };
}
