import type { StoreStateCreate } from "@/store/localStore";

export type ShortcutsDialogState = {
  shortcutsDialog: {
    /** Whether the sidebar's Keyboard Shortcuts dialog is open */
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
    toggle: () => void;
  };
};

export const shortcutsDialogStore: StoreStateCreate<ShortcutsDialogState> = (
  set,
) => ({
  shortcutsDialog: {
    isOpen: false,
    setIsOpen: (isOpen) =>
      set((state) => {
        state.shortcutsDialog.isOpen = isOpen;
      }),
    toggle: () =>
      set((state) => {
        state.shortcutsDialog.isOpen = !state.shortcutsDialog.isOpen;
      }),
  },
});
