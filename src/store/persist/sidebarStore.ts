import type { PersistStoreStateCreate } from "@/store/persistStore";

export type SidebarState = {
  sidebar: {
    isOpen: boolean;
    setIsOpen: (isOpen: boolean) => void;
  };
};

/** Whether the desktop sidebar is expanded, remembered between visits. */
export const sidebarStore: PersistStoreStateCreate<SidebarState> = (set) => ({
  sidebar: {
    isOpen: true,
    setIsOpen: (isOpen) =>
      set((state) => {
        state.sidebar.isOpen = isOpen;
      }),
  },
});
