import {
  createAuthServer,
  extractNeonAuthCookies,
  handleAuthProxyRequest,
  processAuthMiddleware,
  serializeSetCookie,
} from "@neon/auth/server";

import { requireEnv } from "@/server/env";

const getConfig = () => ({
  baseUrl: requireEnv("NEON_AUTH_BASE_URL"),
  cookieSecret: requireEnv("NEON_AUTH_COOKIE_SECRET"),
});

/** Forwards an `/api/auth/*` request to Neon Auth. */
export function handleAuthRequest(request: Request) {
  const path = new URL(request.url).pathname.replace(/^\/api\/auth\//, "");

  return handleAuthProxyRequest({ ...getConfig(), request, path });
}

/**
 * Finishes a social sign-in: Neon Auth returns the browser with a one-time
 * verifier, which is exchanged here for the session cookies.
 */
export async function handleOAuthCallback(request: Request) {
  const { pathname } = new URL(request.url);
  const result = await processAuthMiddleware({
    ...getConfig(),
    request,
    pathname,
    skipRoutes: [pathname],
    loginUrl: "/sign-in",
  });
  const isSignedIn = result.action === "redirect_oauth";

  const headers = new Headers({
    location: isSignedIn ? "/" : "/sign-in?error=social",
  });

  if (isSignedIn) {
    for (const cookie of result.cookies) headers.append("set-cookie", cookie);
  }

  return new Response(null, { status: 302, headers });
}

/**
 * The signed-in user of a request, or `null`.
 *
 * @param request - The incoming request.
 * @param responseHeaders - Receives any refreshed session cookies.
 */
export async function getSessionUser(
  request: Request,
  responseHeaders: Headers,
) {
  const auth = createAuthServer({
    ...getConfig(),
    context: () => ({
      getCookies: () => extractNeonAuthCookies(request.headers),
      setCookie: (name, value, options) => {
        responseHeaders.append(
          "set-cookie",
          serializeSetCookie({ name, value, ...options }),
        );
      },
      getHeader: (name) => request.headers.get(name),
      getOrigin: () => new URL(request.url).origin,
      getFramework: () => "tanstack-start",
    }),
  });

  const { data } = await auth.getSession();

  return data?.user ?? null;
}
