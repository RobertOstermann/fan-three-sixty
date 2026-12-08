import { useHotkey } from "@tanstack/react-hotkeys";
import { Keyboard } from "lucide-react";

import { KeyboardShortcutsDialogContent } from "@/router/routes/_app/-components/layout/shortcuts/KeyboardShortcutsDialogContent";

import { ShortcutKeys } from "@/components/custom/ShortcutKeys";
import { Dialog, DialogContent } from "@/components/shadcn/ui/dialog";
import {
  SidebarMenuButton,
  SidebarMenuButtonLabel,
  SidebarMenuItem,
} from "@/components/shadcn/ui/sidebar";
import { appHotkeys } from "@/helper/tanstack/tanstackHotkeys";
import { useTranslation } from "@/i18n/hooks";
import { useLocalStore } from "@/store/localStore";

/**
 * The sidebar item that opens the keyboard shortcuts dialog, with its own
 * shortcut on the right. The `showShortcuts` app hotkey toggles the dialog
 * too.
 */
export function KeyboardShortcutsItem() {
  const { t } = useTranslation();
  // In the local store so the "open shortcuts" action can open it
  const { isOpen, setIsOpen, toggle } = useLocalStore(
    (state) => state.shortcutsDialog,
  );
  const title = t("components.keyboard_shortcuts.title");

  useHotkey(appHotkeys.showShortcuts, () => toggle());

  return (
    <SidebarMenuItem>
      <SidebarMenuButton tooltip={title} onClick={() => setIsOpen(true)}>
        <Keyboard />
        <SidebarMenuButtonLabel>{title}</SidebarMenuButtonLabel>
        <ShortcutKeys
          shortcut="showShortcuts"
          className="ms-auto group-data-[collapsible=icon]:hidden"
        />
      </SidebarMenuButton>
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="flex max-h-[85vh] flex-col sm:max-w-lg">
          <KeyboardShortcutsDialogContent />
        </DialogContent>
      </Dialog>
    </SidebarMenuItem>
  );
}
