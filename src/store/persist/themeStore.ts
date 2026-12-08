import { isThemeTransitionRunning, runThemeTransition } from "@/helper/theme";
import type { PersistStoreStateCreate } from "@/store/persistStore";

type Theme = "light" | "dark" | "system";

/** The light and dark color modes. */
export type ThemeMode = "light" | "dark";

/** The OS color scheme, which the `"system"` theme follows. */
export const getSystemTheme = (): "light" | "dark" => {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
};

export type ThemeState = {
  theme: {
    theme: Theme;
    setTheme: (theme: Theme) => void;
    toggleTheme: () => void;
  };
};

export const themeStore: PersistStoreStateCreate<ThemeState> = (set) => ({
  theme: {
    theme: "system",
    setTheme: (theme) =>
      runThemeTransition(() =>
        set((state) => {
          state.theme.theme = theme;
        }),
      ),
    toggleTheme: () => {
      // A second toggle mid-crossfade would cut it off and flash the old theme
      if (isThemeTransitionRunning()) return;
      runThemeTransition(() =>
        set((state) => {
          const storedTheme = state.theme.theme;
          const effectiveTheme =
            storedTheme === "system" ? getSystemTheme() : storedTheme;
          const nextTheme: Theme =
            effectiveTheme === "light" ? "dark" : "light";

          state.theme.theme = nextTheme;
        }),
      );
    },
  },
});
