import type { PropsWithChildren } from "react";
import { HotkeysProvider } from "@tanstack/react-hotkeys";

import { useUserShortcuts } from "@/helper/shortcuts/useUserShortcuts";
import { appHotkeys } from "@/helper/tanstack/tanstackHotkeys";

/**
 * Provides the app hotkeys with the shortcuts the signed-in user changed, from
 * `persistStore`. Switches to the next user's (or the defaults) when someone
 * else signs in.
 */
export function ShortcutsProvider(props: PropsWithChildren) {
  const { customHotkeys, setCustomHotkeys } = useUserShortcuts();

  return (
    <HotkeysProvider
      appHotkeys={appHotkeys}
      customHotkeys={customHotkeys}
      onCustomHotkeysChange={setCustomHotkeys}
    >
      {props.children}
    </HotkeysProvider>
  );
}
