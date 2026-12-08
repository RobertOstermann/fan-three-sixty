import type { PropsWithChildren } from "react";
import { useHotkeys } from "@tanstack/react-hotkeys";
import { useNavigate } from "@tanstack/react-router";

import { useSidebar } from "@/components/shadcn/ui/sidebar";
import { authClient } from "@/helper/auth";
import { useUserShortcuts } from "@/helper/shortcuts/useUserShortcuts";
import { ROLE_PAGES, switchView } from "@/helper/view";
import { useTranslation } from "@/i18n/hooks";
import { NAV_ITEMS } from "@/routes/_app/-components/layout/nav";
import type {
  ShortcutAction,
  ShortcutActionGroup,
} from "@/routes/_app/-components/layout/shortcuts/useShortcutActions";
import { ShortcutActionsContext } from "@/routes/_app/-components/layout/shortcuts/useShortcutActions";
import type { Viewer } from "@/routes/_app/+layout";
import { viewKey } from "@/server/access/roles";
import { useLocalStore } from "@/store/localStore";
import { usePersistStore } from "@/store/persistStore";

/** The pages and actions of the current view */
function useBuildGroups(viewer: Viewer): ShortcutActionGroup[] {
  const { t } = useTranslation();
  const toggleTheme = usePersistStore((state) => state.theme.toggleTheme);
  const openShortcuts = useLocalStore(
    (state) => state.shortcutsDialog.setIsOpen,
  );
  const { view, options } = viewer;

  const pagePaths = [
    ...ROLE_PAGES[view.role],
    "/profile" as const,
    ...(options.length > 1 ? (["/view-as"] as const) : []),
  ];
  const pages = pagePaths.map((to): ShortcutAction => ({
    id: to,
    label: NAV_ITEMS[to].label,
    link: { to },
  }));

  const viewAs = options
    .filter((option) => viewKey(option) !== viewKey(view))
    // An admin has two per stand, too many to list: those are on "View as"
    .filter((option) => options[0]?.role !== "admin" || !("standId" in option))
    .map((option): ShortcutAction => {
      const role = t(`components.view_as.roles.${option.role}`);
      const detail = [option.ownerName, option.standName]
        .filter(Boolean)
        .join(", ");

      return {
        id: `view-as-${viewKey(option)}`,
        label: "components.shortcut_actions.view_as",
        labelOptions: { role: detail ? `${role} (${detail})` : role },
        // The first option is the person's own role
        run: () =>
          switchView(
            viewKey(option) === viewKey(options[0]!)
              ? undefined
              : viewKey(option),
          ),
      };
    });

  const actions: ShortcutAction[] = [
    {
      id: "toggle-theme",
      label: "components.theme_controller.toggle",
      shortcut: "toggleTheme",
      run: () => toggleTheme(),
    },
    {
      id: "keyboard-shortcuts",
      label: "components.keyboard_shortcuts.title",
      shortcut: "showShortcuts",
      run: () => openShortcuts(true),
    },
    ...viewAs,
    {
      id: "logout",
      label: "components.nav.sign_out",
      run: async () => {
        await authClient.signOut();
        switchView(undefined);
      },
    },
  ];

  return [
    {
      id: "pages",
      heading: "components.shortcut_actions.pages",
      actions: pages,
    },
    {
      id: "actions",
      heading: "components.shortcut_actions.actions",
      actions,
    },
  ];
}

/**
 * Provides the actions that can have a shortcut, and registers the shortcuts
 * the user gave them.
 */
export function ShortcutActionsProvider(
  props: PropsWithChildren<{ viewer: Viewer }>,
) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { setOpenMobile } = useSidebar();
  const { actionHotkeys } = useUserShortcuts();
  const groups = useBuildGroups(props.viewer);

  useHotkeys(
    groups
      .flatMap((group) => group.actions)
      .flatMap((action) => {
        const hotkey = actionHotkeys[action.id];
        if (!hotkey) return [];

        return [
          {
            hotkey,
            callback: () => {
              setOpenMobile(false);
              if (action.run) void action.run();
              else void navigate(action.link);
            },
            options: {
              requireReset: true,
              meta: { name: t(action.label, action.labelOptions) },
            },
          },
        ];
      }),
  );

  return (
    <ShortcutActionsContext value={groups}>
      {props.children}
    </ShortcutActionsContext>
  );
}
