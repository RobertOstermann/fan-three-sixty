import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import type { TRPCOptionsProxy } from "@trpc/tanstack-react-query";
import dayjs from "dayjs";
import utc from "dayjs/plugin/utc";

import { NotFound } from "@/components/custom/NotFound";
import { ToastQueue } from "@/components/custom/toast/ToastQueue";
import { ShortcutsProvider } from "@/components/providers/ShortcutsProvider";
import { TextDirectionProvider } from "@/components/providers/TextDirectionProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { themeScript } from "@/components/providers/themeScript";
import { Toaster } from "@/components/shadcn/ui/sonner";
import { TooltipProvider } from "@/components/shadcn/ui/tooltip";
import type { AppRouter } from "@/server/trpc/router";
import styles from "@/styles.css?url";

dayjs.extend(utc);

type RouterContext = {
  queryClient: QueryClient;
  trpc: TRPCOptionsProxy<AppRouter>;
};

export const Route = createRootRouteWithContext<RouterContext>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "FanThreeSixty" },
    ],
    links: [
      { rel: "stylesheet", href: styles },
      { rel: "icon", href: "/favicon.ico" },
    ],
  }),
  component: RootComponent,
  notFoundComponent: () => <NotFound fullScreen />,
});

function RootComponent() {
  return (
    <html lang="en-US" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <HeadContent />
      </head>
      <body>
        <ThemeProvider>
          <TextDirectionProvider>
            <ShortcutsProvider>
              <TooltipProvider>
                <Outlet />
                <Toaster />
                <ToastQueue />
              </TooltipProvider>
            </ShortcutsProvider>
          </TextDirectionProvider>
        </ThemeProvider>
        <Scripts />
      </body>
    </html>
  );
}
