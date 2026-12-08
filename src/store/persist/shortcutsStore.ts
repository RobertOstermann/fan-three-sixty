import type { CustomHotkeys, HotkeyChord } from "@tanstack/react-hotkeys";
import { castDraft } from "immer";

import type { PersistStoreStateCreate } from "@/store/persistStore";

/** One user's shortcut changes */
export type UserShortcuts = {
  /**
   * The app hotkeys the user rebound, from `HotkeysProvider`'s
   * `onCustomHotkeysChange`. The rest keep their default.
   */
  customHotkeys: CustomHotkeys;
  /**
   * Shortcuts the user gave actions, keyed by action id. Search entries have
   * none by default.
   */
  actionHotkeys: Record<string, HotkeyChord>;
};

export type ShortcutsState = {
  shortcuts: {
    /**
     * Each user's changes, keyed by lowercased email, so people sharing a
     * browser (common at a shared register) don't inherit each other's
     * shortcuts but can copy them.
     */
    byUser: Record<string, UserShortcuts>;
    setCustomHotkeys: (email: string, customHotkeys: CustomHotkeys) => void;
    /** Sets a search action's shortcut, or removes it with `null` */
    setActionHotkey: (
      email: string,
      id: string,
      hotkey: HotkeyChord | null,
    ) => void;
    resetActionHotkeys: (email: string) => void;
    /** Replaces all of a user's changes, such as after copying another's */
    setUserShortcuts: (email: string, shortcuts: UserShortcuts) => void;
  };
};

/** A user's shortcuts before they change any */
export const emptyUserShortcuts = (): UserShortcuts => ({
  customHotkeys: {},
  actionHotkeys: {},
});

export const shortcutsStore: PersistStoreStateCreate<ShortcutsState> = (
  set,
) => ({
  shortcuts: {
    byUser: {},
    setCustomHotkeys: (email, customHotkeys) =>
      set((state) => {
        const user = (state.shortcuts.byUser[email] ??=
          castDraft(emptyUserShortcuts()));
        user.customHotkeys = castDraft(customHotkeys);
      }),
    setActionHotkey: (email, id, hotkey) =>
      set((state) => {
        const user = (state.shortcuts.byUser[email] ??=
          castDraft(emptyUserShortcuts()));
        if (hotkey) {
          user.actionHotkeys[id] = castDraft(hotkey);
        } else {
          delete user.actionHotkeys[id];
        }
      }),
    resetActionHotkeys: (email) =>
      set((state) => {
        const user = state.shortcuts.byUser[email];
        if (user) user.actionHotkeys = {};
      }),
    setUserShortcuts: (email, shortcuts) =>
      set((state) => {
        state.shortcuts.byUser[email] = castDraft(shortcuts);
      }),
  },
});
