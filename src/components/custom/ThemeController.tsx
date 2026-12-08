import { cn } from "cn";
import { Moon, Sun } from "lucide-react";

import { ShortcutKeys } from "@/components/custom/ShortcutKeys";
import { Typography } from "@/components/custom/Typography";
import { useEffectiveTheme } from "@/components/providers/useEffectiveTheme";
import { Button } from "@/components/shadcn/ui/button";
import { DropdownMenuItem } from "@/components/shadcn/ui/dropdown-menu";
import {
  SidebarMenuButton,
  SidebarMenuButtonLabel,
  SidebarMenuItem,
} from "@/components/shadcn/ui/sidebar";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/shadcn/ui/tooltip";
import { useTranslation } from "@/i18n/hooks";
import { usePersistStore } from "@/store/persistStore";

type Props = {
  variant: "dropdown" | "sidebar" | "button";
  /** The className for the icons */
  className?: string;
};

export function ThemeController(props: Props) {
  const { variant, className } = props;

  const { t } = useTranslation();
  const toggleTheme = usePersistStore((state) => state.theme.toggleTheme);
  const effectiveTheme = useEffectiveTheme();

  if (variant === "dropdown") {
    return (
      <DropdownMenuItem onClick={() => toggleTheme()} closeOnClick={false}>
        {effectiveTheme === "dark" ? <Moon /> : <Sun />}
        <Typography text="components.theme_controller.toggle" />
      </DropdownMenuItem>
    );
  }

  if (variant === "sidebar") {
    return (
      <SidebarMenuItem>
        <SidebarMenuButton
          tooltip="components.theme_controller.toggle"
          onClick={() => toggleTheme()}
        >
          {effectiveTheme === "dark" ? <Moon /> : <Sun />}
          <SidebarMenuButtonLabel>
            <Typography text="components.theme_controller.toggle" />
          </SidebarMenuButtonLabel>
          <ShortcutKeys
            shortcut="toggleTheme"
            className="ms-auto group-data-[collapsible=icon]:hidden"
          />
        </SidebarMenuButton>
      </SidebarMenuItem>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="ghost"
            aria-label={t("components.theme_controller.toggle")}
            onClick={toggleTheme}
            className="text-muted-foreground transition-none hover:text-foreground"
          />
        }
      >
        <Sun className={cn("size-6 dark:hidden", className)} />
        <Moon className={cn("hidden size-6 dark:block", className)} />
      </TooltipTrigger>
      <TooltipContent>
        <Typography text="components.theme_controller.toggle" />
      </TooltipContent>
    </Tooltip>
  );
}
