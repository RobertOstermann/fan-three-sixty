import { db } from "@/server/prisma/db";

/** Everyone who has not been deleted, by name, with their stand membership */
export async function findPeople() {
  const [users, members] = await Promise.all([
    db.orm.public.User.where((user) => user.deletedAt.isNull())
      .orderBy((user) => user.name.asc())
      .all(),
    db.orm.public.StandMember.include("stand").all(),
  ]);
  const byUser = new Map(members.map((member) => [member.userId, member]));

  return users.map((user) => ({ user, member: byUser.get(user.id) ?? null }));
}
