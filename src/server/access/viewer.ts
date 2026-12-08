import { getSessionUser } from "@/server/auth";
import { readCookies } from "@/server/cookies";
import { db } from "@/server/prisma/db";
import type { View } from "./roles";
import { canImpersonate, getOwnView, IMPERSONATE_COOKIE } from "./roles";

type SessionUser = { id: string; email: string; name: string };

/**
 * Creates the `User` row on first sign-in. Everyone starts as a customer. The
 * name is only copied then, so one changed on the profile page is kept.
 */
async function ensureUser({ id, email, name }: SessionUser) {
  const lowerEmail = email.toLowerCase();
  const existing = await db.orm.public.User.first({ id });
  if (existing?.email === lowerEmail) return existing;

  // An upsert, since a first page load can send several requests at once
  return db.orm.public.User.upsert({
    create: { id, email: lowerEmail, name },
    update: { email: lowerEmail },
  });
}

/** A person's highest role, from their admin flag and stand membership */
async function findView(user: { id: string; isAdmin: boolean }) {
  const membership = await db.orm.public.StandMember.first({ userId: user.id });

  return getOwnView(user.isAdmin, membership);
}

/** The person being impersonated, if the actor may do that */
async function findTarget(actorView: View, id: string | undefined) {
  if (!id) return null;

  const target = await db.orm.public.User.first({ id });
  if (!target || target.deletedAt) return null;
  const view = await findView(target);

  return canImpersonate(actorView, view) ? { user: target, view } : null;
}

/**
 * The signed-in person, and who the request acts as: themselves, or the person
 * they are impersonating. `viewer` is `null` when not signed in, or when an
 * admin deleted the person, which `isRemoved` tells apart.
 */
async function findViewer(request: Request, responseHeaders: Headers) {
  const sessionUser = await getSessionUser(request, responseHeaders);
  if (!sessionUser) return { viewer: null, isRemoved: false };

  const actor = await ensureUser(sessionUser);
  if (actor.deletedAt) return { viewer: null, isRemoved: true };
  const actorView = await findView(actor);
  // A forged or stale cookie falls back to the person themselves
  const viewCookie = readCookies(request).get(IMPERSONATE_COOKIE);
  const target = await findTarget(
    actorView,
    viewCookie && decodeURIComponent(viewCookie),
  );
  const { user, view } = target ?? { user: actor, view: actorView };

  return {
    viewer: {
      /** Whose data the request reads and writes */
      user: { id: user.id, email: user.email, name: user.name },
      /** What the request is allowed to do */
      view,
      /** Who actually signed in */
      actor: { id: actor.id, view: actorView },
      isImpersonating: Boolean(target),
      canImpersonate: actorView.role === "admin" || actorView.role === "owner",
    },
    isRemoved: false,
  };
}

const viewers = new WeakMap<Request, ReturnType<typeof findViewer>>();

/**
 * `findViewer`, once per request: a batch of tRPC calls, or a page rendered on
 * the server, would otherwise check the session for each call.
 */
export function getViewer(request: Request, responseHeaders: Headers) {
  let viewer = viewers.get(request);
  if (!viewer) {
    viewer = findViewer(request, responseHeaders);
    viewers.set(request, viewer);
  }

  return viewer;
}
