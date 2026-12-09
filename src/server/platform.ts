import { detectPlatform } from "@tanstack/react-hotkeys";
import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";

/**
 * The visitor's platform (`mac`, `windows`, or `linux`), from the request's
 * user agent. The server renders shortcut labels with it, so Mac users don't
 * see Linux labels until the page loads.
 */
export const getPlatform = createServerFn().handler(() =>
  detectPlatform(getRequestHeader("user-agent")),
);
