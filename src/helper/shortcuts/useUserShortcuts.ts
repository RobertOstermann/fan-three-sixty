import type { CustomHotkeys, HotkeyChord } from "@tanstack/react-hotkeys";
import { areHotkeysEqual } from "@tanstack/react-hotkeys";

import { authClient } from "@/helper/auth";
import { appHotkeys } from "@/helper/tanstack/tanstackHotkeys";
import type { UserShortcuts } from "@/store/persist/shortcutsStore";
import { emptyUserShortcuts } from "@/store/persist/shortcutsStore";
import { usePersistStore } from "@/store/persistStore";

const NO_CUSTOM_HOTKEYS: CustomHotkeys = {};
const NO_ACTION_HOTKEYS: Record<string, HotkeyChord> = {};

/**
 * Whether a user changed any shortcut that can be copied.
 *
 * @param shortcuts The user's changes
 */
function hasShortcuts(shortcuts: UserShortcuts) {
  return (
    Object.keys(shortcuts.customHotkeys).length > 0 ||
    Object.keys(shortcuts.actionHotkeys).length > 0
  );
}

/**
 * Replaces the current user's shortcuts with another user's, as far as they
 * apply to the current role. App hotkeys apply to every role, so they're copied
 * whole. Action shortcuts for `actionIds`, the entries the current role has,
 * are set to the source's (or removed). The current user's shortcuts for other
 * roles' entries stay unless the copied keys now take them.
 *
 * @param current The current user's changes
 * @param source The changes to copy
 * @param actionIds The actions the current role can give shortcuts
 */
function mergeShortcuts(
  current: UserShortcuts,
  source: UserShortcuts,
  actionIds: string[],
): UserShortcuts {
  const copiedActions = Object.fromEntries(
    Object.entries(source.actionHotkeys).filter(([id]) =>
      actionIds.includes(id),
    ),
  );
  const appChords = Object.values(appHotkeys).flatMap((appHotkey) => {
    const custom = source.customHotkeys[appHotkey.id];
    const hotkey = custom === undefined ? appHotkey.defaultHotkey : custom;
    return typeof hotkey === "string" ? [hotkey] : [];
  });
  const takenChords = [...appChords, ...Object.values(copiedActions)];
  const isTaken = (chord: HotkeyChord) =>
    takenChords.some((taken) => areHotkeysEqual(taken, chord));
  const keptActions = Object.fromEntries(
    Object.entries(current.actionHotkeys).filter(
      ([id, chord]) => !actionIds.includes(id) && !isTaken(chord),
    ),
  );

  return {
    customHotkeys: { ...source.customHotkeys },
    actionHotkeys: { ...keptActions, ...copiedActions },
  };
}

/**
 * The signed-in user's shortcut changes, keyed by their email, with setters
 * bound to them. Before the session loads and while logged out there is no
 * user, so everything is the defaults and the setters do nothing.
 */
export function useUserShortcuts() {
  const user = authClient.useSession().data?.user;
  const email = user?.email?.trim().toLowerCase() || undefined;
  const byUser = usePersistStore((state) => state.shortcuts.byUser);
  const {
    setCustomHotkeys,
    setActionHotkey,
    resetActionHotkeys,
    setUserShortcuts,
  } = usePersistStore((state) => state.shortcuts);
  const userShortcuts = email ? byUser[email] : undefined;

  return {
    hasUser: email !== undefined,
    customHotkeys: userShortcuts?.customHotkeys ?? NO_CUSTOM_HOTKEYS,
    actionHotkeys: userShortcuts?.actionHotkeys ?? NO_ACTION_HOTKEYS,
    /** Other emails on this browser with shortcut changes to copy */
    otherEmails: Object.entries(byUser)
      .filter(
        ([other, shortcuts]) => other !== email && hasShortcuts(shortcuts),
      )
      .map(([other]) => other)
      .sort(),
    setCustomHotkeys: (customHotkeys: CustomHotkeys) => {
      if (email) setCustomHotkeys(email, customHotkeys);
    },
    setActionHotkey: (id: string, hotkey: HotkeyChord | null) => {
      if (email) setActionHotkey(email, id, hotkey);
    },
    resetActionHotkeys: () => {
      if (email) resetActionHotkeys(email);
    },
    /**
     * Copies another email's shortcuts, as far as they apply to the current
     * role (see `mergeShortcuts`).
     *
     * @param fromEmail One of `otherEmails`
     * @param actionIds The actions the current role can give shortcuts
     */
    copyFrom: (fromEmail: string, actionIds: string[]) => {
      const source = byUser[fromEmail];
      if (!email || !source) return;
      setUserShortcuts(
        email,
        mergeShortcuts(
          userShortcuts ?? emptyUserShortcuts(),
          source,
          actionIds,
        ),
      );
    },
  };
}
