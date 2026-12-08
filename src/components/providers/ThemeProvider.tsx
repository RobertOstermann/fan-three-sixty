import type { PropsWithChildren } from "react";
import { useLayoutEffect } from "react";

import { getSystemTheme } from "@/store/persist/themeStore";
import { usePersistStore } from "@/store/persistStore";

/** Applies the theme's `dark` class to the document. */
export function ThemeProvider(props: PropsWithChildren) {
  // Reads the store directly: during hydration, rendered values are still the
  // server's defaults and would undo what `themeScript` applied.
  useLayoutEffect(() => {
    void usePersistStore.persist.rehydrate();

    const apply = () => {
      const { theme } = usePersistStore.getState().theme;
      const effectiveTheme = theme === "system" ? getSystemTheme() : theme;

      document.documentElement.classList.toggle(
        "dark",
        effectiveTheme === "dark",
      );
    };

    apply();

    const unsubscribe = usePersistStore.subscribe(apply);
    const query = window.matchMedia("(prefers-color-scheme: dark)");
    query.addEventListener("change", apply);

    return () => {
      unsubscribe();
      query.removeEventListener("change", apply);
    };
  }, []);

  return <>{props.children}</>;
}
