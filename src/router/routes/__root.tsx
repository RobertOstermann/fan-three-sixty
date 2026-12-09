import type { QueryClient } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import type { TRPCOptionsProxy } from "@trpc/tanstack-react-query";

import { NotFoundComponent } from "@/router/components/NotFoundComponent";
import { siteMeta } from "@/router/utils/seo";

import { ToastQueue } from "@/components/custom/toast/ToastQueue";
import { ShortcutsProvider } from "@/components/providers/ShortcutsProvider";
import { TextDirectionProvider } from "@/components/providers/TextDirectionProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { themeScript } from "@/components/providers/themeScript";
import { Toaster } from "@/components/shadcn/ui/sonner";
import { TooltipProvider } from "@/components/shadcn/ui/tooltip";
import { getPlatform } from "@/server/platform";
import type { AppRouter } from "@/server/trpc/router";
import styles from "@/styles.css?url";

type RouterContext = {
  queryClient: QueryClient;
  trpc: TRPCOptionsProxy<AppRouter>;
};

export const Route = createRootRouteWithContext<RouterContext>()({
  loader: () => getPlatform(),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      ...siteMeta(),
    ],
    links: [
      { rel: "stylesheet", href: styles },
      { rel: "icon", href: "/favicon.ico" },
    ],
  }),
  // The platform doesn't change while the app is open
  staleTime: Infinity,
  component: RootComponent,
  notFoundComponent: () => <NotFoundComponent fullScreen />,
});

function RootComponent() {
  const platform = Route.useLoaderData();

  return (
    <html lang="en-US" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <HeadContent />
      </head>
      <body>
        <ThemeProvider>
          <TextDirectionProvider>
            <ShortcutsProvider platform={platform}>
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
