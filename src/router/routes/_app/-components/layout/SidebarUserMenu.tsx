import { Link } from "@tanstack/react-router";
import { ChevronsUpDown, Eye, LogOut, UserPlus, UserRound } from "lucide-react";

import type { Viewer } from "@/router/routes/_app/+layout";

import { Typography } from "@/components/custom/Typography";
import { Avatar, AvatarFallback } from "@/components/shadcn/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/shadcn/ui/dropdown-menu";
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/shadcn/ui/sidebar";
import { authClient } from "@/helper/auth";
import { useAccounts } from "@/helper/useAccounts";
import { switchView } from "@/helper/view";
import { useTranslation } from "@/i18n/hooks";

/**
 * The user button at the bottom of the sidebar. Shows the role being viewed,
 * and opens a menu to switch accounts, go to "View as", or sign out.
 */
export function SidebarUserMenu({ viewer }: { viewer: Viewer }) {
  const { t } = useTranslation();
  const { isMobile } = useSidebar();
  const { user, view, actor, isViewingAs } = viewer;
  const { accounts, switchTo, add } = useAccounts();
  const others = accounts.filter((account) => account.id !== actor.id);

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <SidebarMenuButton
                size="lg"
                className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
              />
            }
          >
            <Avatar className="size-8 rounded-full">
              <AvatarFallback className="bg-primary text-primary-foreground">
                {user.name.at(0)?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-start leading-tight">
              <span className="truncate text-sm font-medium">{user.name}</span>
              <span className="truncate text-xs text-muted-foreground">
                {isViewingAs ? (
                  <Typography
                    text="components.view_as.viewing"
                    textOptions={{
                      role: t(`components.view_as.roles.${view.role}`),
                    }}
                  />
                ) : (
                  <Typography text={`components.view_as.roles.${view.role}`} />
                )}
              </span>
            </div>
            <ChevronsUpDown className="ms-auto" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-56"
            side={isMobile ? "top" : "inline-end"}
            align="end"
            sideOffset={8}
          >
            {viewer.canViewAs && (
              <>
                <DropdownMenuItem render={<Link to="/view-as" />}>
                  <Eye />
                  <Typography text="components.view_as.title" />
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            {others.length > 0 && (
              <DropdownMenuGroup>
                <DropdownMenuLabel>
                  <Typography text="components.accounts.switch" />
                </DropdownMenuLabel>
                {others.map((account) => (
                  <DropdownMenuItem
                    key={account.id}
                    onClick={() => switchTo(account.id)}
                  >
                    <UserRound />
                    <span className="truncate">{account.email}</span>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuGroup>
            )}
            <DropdownMenuItem onClick={add}>
              <UserPlus />
              <Typography text="components.accounts.add" />
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={async () => {
                await authClient.signOut();
                // Also forgets the chosen view
                switchView(undefined);
              }}
            >
              <LogOut />
              <Typography text="components.nav.sign_out" />
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
