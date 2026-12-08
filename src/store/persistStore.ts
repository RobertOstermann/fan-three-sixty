import { mergeDeepLeft } from "ramda";
import type { StateCreator } from "zustand";
import { create } from "zustand";
import type { PersistOptions } from "zustand/middleware";
import { persist } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import type { ShortcutsState } from "@/store/persist/shortcutsStore";
import { shortcutsStore } from "@/store/persist/shortcutsStore";
import type { SidebarState } from "@/store/persist/sidebarStore";
import { sidebarStore } from "@/store/persist/sidebarStore";
import type { ThemeState } from "@/store/persist/themeStore";
import { themeStore } from "@/store/persist/themeStore";

export type PersistStoreState = ThemeState & SidebarState & ShortcutsState;

export type PersistStoreStateCreate<T> = StateCreator<
  PersistStoreState,
  [["zustand/persist", unknown], ["zustand/immer", never]],
  [],
  T
>;

export const ZUSTAND_CLIENT_KEY = "FanThreeSixty_Zustand_Cache";

const options: PersistOptions<PersistStoreState> = {
  name: ZUSTAND_CLIENT_KEY,
  // By default this is a shallow merge.
  // A deep merge allows for nested methods, but is 15 times slower than a shallow merge.
  merge: (persistedState, currentState) =>
    mergeDeepLeft(persistedState ?? {}, currentState),
  version: 1,
  // `localStorage` is not available during SSR, and the first client render has
  // to match the server's. `ThemeProvider` rehydrates after mounting.
  skipHydration: true,
};

export const usePersistStore = create<PersistStoreState>()(
  persist(
    immer((...props) => ({
      ...themeStore(...props),
      ...sidebarStore(...props),
      ...shortcutsStore(...props),
    })),
    options,
  ),
);
