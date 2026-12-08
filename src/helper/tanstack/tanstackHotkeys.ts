import type { HotkeyChord } from "@tanstack/react-hotkeys";
import { defineAppHotkeys } from "@tanstack/react-hotkeys";

import type { TranslationKey } from "@/i18n/constants";

/**
 * Every app-wide keyboard shortcut. The shortcuts dialog in the sidebar lists
 * them in this order, and users can rebind each one there. The ids key the
 * users' saved bindings, so renaming one drops its customizations.
 */
export const appHotkeys = defineAppHotkeys({
  openSearch: {
    hotkey: "Shift+Meta+P",
    meta: { label: "components.keyboard_shortcuts.open_search" },
    options: { requireReset: true },
  },
  toggleSidebar: {
    hotkey: "Meta+B",
    meta: { label: "components.keyboard_shortcuts.toggle_sidebar" },
    options: { requireReset: true },
  },
  toggleTheme: {
    hotkey: "Meta+.",
    meta: { label: "components.keyboard_shortcuts.toggle_theme" },
    options: { requireReset: true },
  },
  showShortcuts: {
    hotkey: "?",
    meta: { label: "components.keyboard_shortcuts.show_shortcuts" },
    options: { requireReset: true },
  },
});

/** Combinations the browser handles before the page sees them */
export const RESERVED_HOTKEYS: HotkeyChord[] = [
  "Control+N",
  "Control+T",
  "Control+W",
  "Control+Shift+N",
  "Control+Shift+T",
  "Control+Shift+W",
  "Control+Tab",
  "Control+Shift+Tab",
  "Meta+N",
  "Meta+T",
  "Meta+W",
  "Meta+Q",
  "Shift+Meta+N",
  "Shift+Meta+T",
  "Shift+Meta+W",
];

declare module "@tanstack/react-hotkeys" {
  interface Register {
    appHotkeys: typeof appHotkeys;
  }
}

declare module "@tanstack/hotkeys" {
  interface HotkeyMeta {
    /** What the shortcut does, shown in the shortcuts dialog */
    label?: TranslationKey;
  }
}
