import { createAuthClient } from "@neon/auth";
import { BetterAuthReactAdapter } from "@neon/auth/react/adapters";

// Requests go through the app's own `/api/auth` proxy, so cookies are first
// party and the server can read the session.
export const authClient = createAuthClient(
  typeof window === "undefined"
    ? "http://localhost/api/auth"
    : `${window.location.origin}/api/auth`,
  { adapter: BetterAuthReactAdapter() },
);
