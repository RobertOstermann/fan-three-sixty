import type { StateCreator } from "zustand";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

import type { ShortcutsDialogState } from "@/store/local/shortcutsDialogStore";
import { shortcutsDialogStore } from "@/store/local/shortcutsDialogStore";
import type { ToastState } from "@/store/local/toast/toastStore";
import { toastStore } from "@/store/local/toast/toastStore";

export type StoreState = ShortcutsDialogState & ToastState;

export type StoreStateCreate<T> = StateCreator<
  StoreState,
  [["zustand/immer", never]],
  [],
  T
>;

export const useLocalStore = create<StoreState>()(
  immer((...props) => ({
    ...shortcutsDialogStore(...props),
    ...toastStore(...props),
  })),
);
