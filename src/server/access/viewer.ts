import { getSessionUser } from "@/server/auth";
import { db } from "@/server/prisma/db";
import { getOwnView, getViewOptions, resolveView, VIEW_COOKIE } from "./roles";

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

/** The signed-in person and the view they are acting as, or `null`. */
export async function getViewer(request: Request, responseHeaders: Headers) {
  const sessionUser = await getSessionUser(request, responseHeaders);
  if (!sessionUser) return null;

  const user = await ensureUser(sessionUser);
  if (user.deletedAt) return null;
  const membership = await db.orm.public.StandMember.first({
    userId: user.id,
  });
  const own = getOwnView(user.isAdmin, membership);

  // Admins can imitate any stand's owner
  const owners = user.isAdmin
    ? await db.orm.public.StandMember.where({ role: "owner" })
        .include("user")
        .include("stand")
        .all()
    : [];
  const options = getViewOptions(
    own,
    owners.map((owner) => owner.standId),
  );
  const view = resolveView(options, readCookie(request, VIEW_COOKIE));

  const standIds = options.flatMap((option) =>
    "standId" in option ? [option.standId] : [],
  );
  const stands = standIds.length
    ? await db.orm.public.Stand.where((s) => s.id.in(standIds)).all()
    : [];

  return {
    user: { id: user.id, email: user.email, name: user.name },
    /** What the request is allowed to do */
    view,
    /** The person's highest role first, then the views they may switch to */
    options: options.map((option) => {
      const standId = "standId" in option ? option.standId : undefined;

      return {
        ...option,
        standName: stands.find((stand) => stand.id === standId)?.name,
        ownerName: user.isAdmin
          ? owners.find((owner) => owner.standId === standId)?.user?.name
          : undefined,
      };
    }),
  };
}

/** Whether the signed-in person was deleted by an admin. */
export async function isRemoved(request: Request, responseHeaders: Headers) {
  const sessionUser = await getSessionUser(request, responseHeaders);
  if (!sessionUser) return false;

  const user = await db.orm.public.User.first({ id: sessionUser.id });

  return Boolean(user?.deletedAt);
}
