import type { PropsWithChildren } from "react";
import { useLocation } from "@tanstack/react-router";

import { AppSidebar } from "@/components/layout/AppSidebar";
import { NAV_ITEMS } from "@/components/layout/nav";
import {
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/shadcn/ui/sidebar";
import { useTranslation } from "@/i18n/hooks";
import type { Viewer } from "@/routes/_app";
import { usePersistStore } from "@/store/persistStore";

/** The frame of every signed-in page: the sidebar beside the page. */
export function AppLayout(props: PropsWithChildren<{ viewer: Viewer }>) {
  const { viewer, children } = props;

  const { t } = useTranslation();
  const isOpen = usePersistStore((state) => state.sidebar.isOpen);
  const setIsOpen = usePersistStore((state) => state.sidebar.setIsOpen);
  const { pathname } = useLocation();
  const page = Object.entries(NAV_ITEMS).find(([to]) => to === pathname)?.[1];

  return (
    <SidebarProvider
      open={isOpen}
      onOpenChange={setIsOpen}
      className="h-svh min-h-0 overflow-hidden"
    >
      <AppSidebar viewer={viewer} />
      <SidebarInset className="min-w-0 overflow-hidden">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b px-4">
          <SidebarTrigger className="size-8" />
          {page && <span className="font-medium">{t(page.label)}</span>}
        </header>
        <div className="flex min-h-0 flex-1 flex-col overflow-auto p-4 sm:p-8">
          {children}
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
