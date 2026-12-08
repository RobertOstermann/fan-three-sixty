import { ChevronsUpDown, Eye, LogOut, UserPlus, UserRound } from "lucide-react";

import { Avatar, AvatarFallback } from "@/components/shadcn/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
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
import type { Viewer } from "@/routes/_app";
import { viewKey } from "@/server/access/roles";

/**
 * The user button at the bottom of the sidebar. Shows the role being viewed,
 * and opens a menu to view as a lower role or sign out.
 */
export function SidebarUserMenu({ viewer }: { viewer: Viewer }) {
  const { t } = useTranslation();
  const { isMobile } = useSidebar();
  const { user, view, options } = viewer;
  const { accounts, switchTo, add } = useAccounts();
  const others = accounts.filter((account) => account.id !== user.id);

  const label = (option: Viewer["options"][number]) => {
    const role = t(`components.view_as.roles.${option.role}`);
    const detail = [option.ownerName, option.standName]
      .filter(Boolean)
      .join(", ");

    return detail ? `${role} (${detail})` : role;
  };

  const viewOptions = (
    <>
      <DropdownMenuRadioGroup
        value={viewKey(view)}
        onValueChange={(key: string) =>
          // The first option is the person's own role
          switchView(key === viewKey(options[0]!) ? undefined : key)
        }
      >
        {options.map((option) => (
          <DropdownMenuRadioItem key={viewKey(option)} value={viewKey(option)}>
            {label(option)}
          </DropdownMenuRadioItem>
        ))}
      </DropdownMenuRadioGroup>
      {options[0]?.role === "admin" &&
        !options.some((option) => option.role === "owner") && (
          <DropdownMenuGroup>
            <DropdownMenuLabel>
              {t("components.view_as.no_owners")}
            </DropdownMenuLabel>
          </DropdownMenuGroup>
        )}
    </>
  );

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
                {t(`components.view_as.roles.${view.role}`)}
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
            {/* Customers have nothing to switch to */}
            {options.length > 1 && (
              <>
                {/* A submenu has no room beside a phone's sidebar */}
                {isMobile ? (
                  <>
                    <DropdownMenuGroup>
                      <DropdownMenuLabel>
                        {t("components.view_as.title")}
                      </DropdownMenuLabel>
                    </DropdownMenuGroup>
                    {viewOptions}
                  </>
                ) : (
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger>
                      <Eye />
                      {t("components.view_as.title")}
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="w-auto min-w-48">
                      {viewOptions}
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                )}
                <DropdownMenuSeparator />
              </>
            )}
            {others.length > 0 && (
              <DropdownMenuGroup>
                <DropdownMenuLabel>
                  {t("components.accounts.switch")}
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
              {t("components.accounts.add")}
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
              {t("components.nav.sign_out")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
