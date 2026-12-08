import { useSyncExternalStore } from "react";

import type { ThemeMode } from "@/store/persist/themeStore";
import { getSystemTheme } from "@/store/persist/themeStore";
import { usePersistStore } from "@/store/persistStore";

const DARK_QUERY = "(prefers-color-scheme: dark)";

const subscribeToSystemTheme = (onChange: () => void) => {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", onChange);

  return () => query.removeEventListener("change", onChange);
};

/**
 * The theme in use: the stored theme, or the OS color scheme for `"system"`.
 * Follows the OS when it switches between light and dark.
 */
export function useEffectiveTheme(): ThemeMode {
  const theme = usePersistStore((state) => state.theme.theme);
  const systemTheme = useSyncExternalStore(
    subscribeToSystemTheme,
    getSystemTheme,
    // The server cannot know the OS color scheme
    () => "light" as const,
  );

  return theme === "system" ? systemTheme : theme;
}
