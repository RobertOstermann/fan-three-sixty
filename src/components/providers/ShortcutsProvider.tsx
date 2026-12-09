import type { PropsWithChildren } from "react";
import type { HotkeyPlatform } from "@tanstack/react-hotkeys";
import { HotkeysProvider } from "@tanstack/react-hotkeys";

import { useUserShortcuts } from "@/helper/shortcuts/useUserShortcuts";
import { appHotkeys } from "@/helper/tanstack/tanstackHotkeys";

/**
 * Provides the app hotkeys with the shortcuts the signed-in user changed, from
 * `persistStore`. Switches to the next user's (or the defaults) when someone
 * else signs in. The platform comes from the request, so server-rendered labels
 * match the browser.
 */
export function ShortcutsProvider(
  props: PropsWithChildren<{ platform: HotkeyPlatform }>,
) {
  const { customHotkeys, setCustomHotkeys } = useUserShortcuts();

  return (
    <HotkeysProvider
      defaultOptions={{ platform: props.platform }}
      appHotkeys={appHotkeys}
      customHotkeys={customHotkeys}
      onCustomHotkeysChange={setCustomHotkeys}
    >
      {props.children}
    </HotkeysProvider>
  );
}
