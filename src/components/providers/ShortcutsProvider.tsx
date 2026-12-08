import type { PropsWithChildren } from "react";
import { HotkeysProvider } from "@tanstack/react-hotkeys";

import { appHotkeys } from "@/helper/tanstack/tanstackHotkeys";

/** Provides the app hotkeys. */
export function ShortcutsProvider(props: PropsWithChildren) {
  return (
    <HotkeysProvider appHotkeys={appHotkeys}>{props.children}</HotkeysProvider>
  );
}
