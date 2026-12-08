import { useEffect } from "react";
import { useHotkey } from "@tanstack/react-hotkeys";
import { Link, useLocation } from "@tanstack/react-router";

import { ThemeController } from "@/components/custom/ThemeController";
import { Logo } from "@/components/images/Logo";
import { getNavPage, NAV_ITEMS } from "@/components/layout/nav";
import { KeyboardShortcutsItem } from "@/components/layout/shortcuts/KeyboardShortcutsItem";
import { ShortcutActionsProvider } from "@/components/layout/shortcuts/ShortcutActions";
import { SidebarUserMenu } from "@/components/layout/SidebarUserMenu";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuButtonLabel,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/shadcn/ui/sidebar";
import { appHotkeys } from "@/helper/tanstack/tanstackHotkeys";
import { ROLE_PAGES } from "@/helper/view";
import { useTranslation } from "@/i18n/hooks";
import type { Viewer } from "@/routes/_app";
import { usePersistStore } from "@/store/persistStore";

export function AppSidebar({ viewer }: { viewer: Viewer }) {
  const { t } = useTranslation();
  const { setOpenMobile, toggleSidebar } = useSidebar();
  const { pathname } = useLocation();
  const toggleTheme = usePersistStore((state) => state.theme.toggleTheme);

  useHotkey(appHotkeys.toggleSidebar, () => toggleSidebar());
  useHotkey(appHotkeys.toggleTheme, () => toggleTheme());

  // Close the mobile sheet after navigating
  useEffect(() => {
    setOpenMobile(false);
  }, [pathname, setOpenMobile]);

  return (
    // Registers the user's own shortcuts and lists them for the dialog
    <ShortcutActionsProvider viewer={viewer}>
      <Sidebar collapsible="icon">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton size="lg" render={<Link to="/" />}>
                <Logo className="size-8 shrink-0" />
                <span className="truncate font-semibold">
                  {t("pages.home.title")}
                </span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>{t("components.nav.menu")}</SidebarGroupLabel>
            <SidebarMenu>
              {ROLE_PAGES[viewer.view.role].map((page) => {
                const { label, Icon } = NAV_ITEMS[page];

                return (
                  <SidebarMenuItem key={page}>
                    <SidebarMenuButton
                      tooltip={t(label)}
                      isActive={getNavPage(pathname) === page}
                      render={<Link to={page} />}
                    >
                      <Icon />
                      <SidebarMenuButtonLabel>
                        {t(label)}
                      </SidebarMenuButtonLabel>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel>{t("components.nav.tools")}</SidebarGroupLabel>
            <SidebarMenu>
              <KeyboardShortcutsItem />
              <ThemeController variant="sidebar" />
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          <SidebarUserMenu viewer={viewer} />
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
    </ShortcutActionsProvider>
  );
}
