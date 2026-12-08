import { getSessionUser } from "@/server/auth";
import { db } from "@/server/prisma/db";
import type { View } from "./roles";
import { canViewAs, getOwnView, VIEW_COOKIE } from "./roles";

type SessionUser = { id: string; email: string; name: string };

/**
 * Creates the `User` row on first sign-in. Everyone starts as a customer. The
 * name is only copied then, so one changed on the profile page is kept.
 */
async function ensureUser({ id, email, name }: SessionUser) {
  const existing = await db.orm.public.User.first({ id });
  if (existing?.email === email.toLowerCase()) return existing;

  // An upsert, since a first page load can send several requests at once
  return db.orm.public.User.upsert({
    create: { id, email: email.toLowerCase(), name },
    update: { email: email.toLowerCase() },
  });
}

const readCookie = (request: Request, name: string) => {
  const pair = request.headers
    .get("cookie")
    ?.split("; ")
    .find((cookie) => cookie.startsWith(`${name}=`));

  return pair && decodeURIComponent(pair.slice(name.length + 1));
};

/** A person's highest role, from their admin flag and stand membership */
async function findView(user: { id: string; isAdmin: boolean }) {
  const membership = await db.orm.public.StandMember.first({ userId: user.id });

  return getOwnView(user.isAdmin, membership);
}

/** The person being viewed as, if the actor may do that */
async function findTarget(actorView: View, id: string | undefined) {
  if (!id) return null;

  const target = await db.orm.public.User.first({ id });
  if (!target || target.deletedAt) return null;
  const view = await findView(target);

  return canViewAs(actorView, view) ? { user: target, view } : null;
}

/**
 * The signed-in person, and who the request acts as: themselves, or the person
 * they are viewing as. `null` when not signed in.
 */
export async function getViewer(request: Request, responseHeaders: Headers) {
  const sessionUser = await getSessionUser(request, responseHeaders);
  if (!sessionUser) return null;

  const actor = await ensureUser(sessionUser);
  if (actor.deletedAt) return null;
  const actorView = await findView(actor);
  // A forged or stale cookie falls back to the person themselves
  const target = await findTarget(actorView, readCookie(request, VIEW_COOKIE));
  const { user, view } = target ?? { user: actor, view: actorView };

  return {
    /** Whose data the request reads and writes */
    user: { id: user.id, email: user.email, name: user.name },
    /** What the request is allowed to do */
    view,
    /** Who actually signed in */
    actor: { id: actor.id, view: actorView },
    isViewingAs: Boolean(target),
    canViewAs: actorView.role === "admin" || actorView.role === "owner",
  };
}

/** Whether the signed-in person was deleted by an admin. */
export async function isRemoved(request: Request, responseHeaders: Headers) {
  const sessionUser = await getSessionUser(request, responseHeaders);
  if (!sessionUser) return false;

  const user = await db.orm.public.User.first({ id: sessionUser.id });

  return Boolean(user?.deletedAt);
}
