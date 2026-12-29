import { NextRequest, NextResponse } from "next/server";
import { compare, hash } from "bcryptjs";
import { eq } from "drizzle-orm";
import { db } from "@/db/client";
import { users } from "@/db/schema";
import { getUserId } from "@/lib/auth-helpers";
import { changePasswordSchema } from "@/lib/validation/auth";
import { checkAndHit } from "@/lib/rate-limit";

/**
 * Changes the signed-in user's password.
 *
 * Requires the current password even though the caller is already signed in:
 * without it, anyone who picks up an unlocked device could lock the owner out.
 * That makes this a password-guessing surface, so it is throttled per account.
 */
export async function POST(request: NextRequest) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const allowed = await checkAndHit(`change-password:user:${userId}`, { windowMinutes: 15, limit: 5 });
  if (!allowed) {
    return NextResponse.json({ error: "Too many attempts. Try again in a few minutes." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = changePasswordSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues.find((i) => i.path[0] === "newPassword");
    return NextResponse.json(
      { error: issue?.message ?? "Your current password and a new one are required." },
      { status: 400 }
    );
  }

  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!(await compare(parsed.data.currentPassword, user.passwordHash))) {
    return NextResponse.json({ error: "Your current password isn't right." }, { status: 400 });
  }

  const passwordHash = await hash(parsed.data.newPassword, 10);
  await db.update(users).set({ passwordHash }).where(eq(users.id, userId));

  return NextResponse.json({ ok: true });
}
