/**
 * Staying signed in as several people. Neon Auth has no multi-session support,
 * so each remembered account keeps its session token in a cookie of its own,
 * and switching copies one into Neon Auth's session cookie. The cookies are as
 * protected as the session itself, and every token is checked with Neon Auth
 * before it is listed or used.
 */

import { serializeSetCookie } from "@neon/auth/server";

import { getSessionUser } from "@/server/auth";

const SESSION_COOKIE = "__Secure-neon-auth.session_token";
const SESSION_DATA_COOKIE = "__Secure-neon-auth.local.session_data";
const PREFIX = "__Secure-account.";
const MAX_AGE = 60 * 60 * 24 * 7;
const MAX_ACCOUNTS = 5;

/** Cookie values exactly as sent, so they can be copied unchanged */
const readCookies = (request: Request) =>
  new Map(
    (request.headers.get("cookie") ?? "").split("; ").map((pair) => {
      const separator = pair.indexOf("=");

      return [pair.slice(0, separator), pair.slice(separator + 1)];
    }),
  );

const setCookie = (headers: Headers, name: string, value: string) =>
  headers.append(
    "set-cookie",
    `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${value ? MAX_AGE : 0}`,
  );

/** Who a session token belongs to, or `null` once it has ended */
const getTokenUser = (request: Request, token: string) =>
  getSessionUser(
    new Request(request.url, {
      headers: { cookie: `${SESSION_COOKIE}=${token}` },
    }),
    // A refreshed cookie here must not replace the active session
    new Headers(),
  );

/** The remembered accounts that are still signed in. Forgets the others. */
export async function listAccounts(request: Request, headers: Headers) {
  const remembered = [...readCookies(request)].filter(([name]) =>
    name.startsWith(PREFIX),
  );

  const accounts = await Promise.all(
    remembered.map(async ([name, token]) => {
      const user = await getTokenUser(request, token);
      if (!user) setCookie(headers, name, "");

      return user && { id: user.id, name: user.name, email: user.email };
    }),
  );

  return accounts.filter((account) => account !== null);
}

/** Keeps the active account, so signing in as someone else leaves it. */
export async function rememberAccount(request: Request, headers: Headers) {
  const cookies = readCookies(request);
  const token = cookies.get(SESSION_COOKIE);
  const user = token && (await getTokenUser(request, token));
  if (!token || !user) return;

  const names = [...cookies.keys()].filter((name) => name.startsWith(PREFIX));
  const name = `${PREFIX}${user.id}`;
  if (!names.includes(name) && names.length >= MAX_ACCOUNTS) {
    setCookie(headers, names[0]!, "");
  }
  setCookie(headers, name, token);
}

/**
 * Makes a remembered account the active one.
 *
 * @returns Whether it is still signed in.
 */
export async function switchAccount(
  request: Request,
  headers: Headers,
  userId: string,
) {
  const token = readCookies(request).get(`${PREFIX}${userId}`);
  const user = token && (await getTokenUser(request, token));
  if (!token || !user || user.id !== userId) return false;

  await rememberAccount(request, headers);
  setCookie(headers, SESSION_COOKIE, token);
  // The cached session belongs to the previous account
  headers.append(
    "set-cookie",
    serializeSetCookie({
      name: SESSION_DATA_COOKIE,
      value: "",
      maxAge: 0,
      path: "/",
      secure: true,
      httpOnly: true,
    }),
  );

  return true;
}
