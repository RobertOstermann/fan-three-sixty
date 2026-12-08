import { useEffect } from "react";
import { useHotkey } from "@tanstack/react-hotkeys";
import { Link, useLocation } from "@tanstack/react-router";
import { Undo2 } from "lucide-react";

import {
  getNavPage,
  NAV_ITEMS,
} from "@/router/routes/_app/-components/layout/nav";
import { KeyboardShortcutsItem } from "@/router/routes/_app/-components/layout/shortcuts/KeyboardShortcutsItem";
import { ShortcutActionsProvider } from "@/router/routes/_app/-components/layout/shortcuts/ShortcutActions";
import { SidebarUserMenu } from "@/router/routes/_app/-components/layout/SidebarUserMenu";
import type { Viewer } from "@/router/routes/_app/+layout";

import { ThemeController } from "@/components/custom/ThemeController";
import { Typography } from "@/components/custom/Typography";
import { Logo } from "@/components/images/Logo";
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
import { ROLE_PAGES, switchImpersonation } from "@/helper/view";
import { usePersistStore } from "@/store/persistStore";

export function AppSidebar({ viewer }: { viewer: Viewer }) {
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
              {/* Branding only: styled like a menu button, but not interactive */}
              <SidebarMenuButton
                size="lg"
                className="pointer-events-none"
                render={<div />}
              >
                <Logo className="size-8 shrink-0" />
                <Typography
                  className="truncate font-semibold"
                  text="pages.home.title"
                />
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>
              <Typography text="components.nav.menu" />
            </SidebarGroupLabel>
            <SidebarMenu>
              {ROLE_PAGES[viewer.view.role].map((page) => (
                <NavItem key={page} page={page} />
              ))}
            </SidebarMenu>
          </SidebarGroup>

          <SidebarGroup className="mt-auto">
            <SidebarGroupLabel>
              <Typography text="components.nav.tools" />
            </SidebarGroupLabel>
            <SidebarMenu>
              <KeyboardShortcutsItem />
              <ThemeController variant="sidebar" />
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter>
          {/* No padding of its own, to line up with the groups above */}
          <SidebarGroup className="p-0">
            <SidebarGroupLabel>
              <Typography text="components.nav.account" />
            </SidebarGroupLabel>
            <SidebarMenu>
              {viewer.isImpersonating && (
                <SidebarMenuItem>
                  <SidebarMenuButton
                    variant="outline"
                    tooltip="components.impersonate.back"
                    onClick={() => switchImpersonation(undefined)}
                  >
                    <Undo2 />
                    <SidebarMenuButtonLabel>
                      <Typography text="components.impersonate.back" />
                    </SidebarMenuButtonLabel>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              )}
              <NavItem page="/profile" />
            </SidebarMenu>
          </SidebarGroup>
          <SidebarUserMenu viewer={viewer} />
        </SidebarFooter>
        <SidebarRail />
      </Sidebar>
    </ShortcutActionsProvider>
  );
}

/** A sidebar link to a page, marked while on it or under it */
function NavItem({ page }: { page: keyof typeof NAV_ITEMS }) {
  const { pathname } = useLocation();
  const { label, Icon } = NAV_ITEMS[page];

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        tooltip={label}
        isActive={getNavPage(pathname) === page}
        render={<Link to={page} />}
      >
        <Icon />
        <SidebarMenuButtonLabel>
          <Typography text={label} />
        </SidebarMenuButtonLabel>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}
