import { NextRequest, NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/db/client";
import {
  catches,
  marks,
  optionValues,
  passwordResetTokens,
  providerUsage,
  sessionMarks,
  sessions,
  users,
} from "@/db/schema";
import { getUserId } from "@/lib/auth-helpers";
import { deleteAccountSchema } from "@/lib/validation/auth";
import { checkAndHit } from "@/lib/rate-limit";

/**
 * Permanently deletes the signed-in user's account and everything they logged.
 *
 * The password is required again because this cannot be undone, and it is
 * throttled for the same reason the password-change route is.
 *
 * Every table is cleared explicitly, children first, in one transaction. The
 * schema declares cascades, but those only fire when the connection enforces
 * foreign keys; a privacy promise shouldn't rest on a connection setting, so
 * this doesn't rely on it.
 */
export async function POST(request: NextRequest) {
  const userId = await getUserId();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const allowed = await checkAndHit(`delete-account:user:${userId}`, { windowMinutes: 15, limit: 5 });
  if (!allowed) {
    return NextResponse.json({ error: "Too many attempts. Try again in a few minutes." }, { status: 429 });
  }

  const body = await request.json().catch(() => null);
  const parsed = deleteAccountSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter your password to delete your account." }, { status: 400 });
  }

  const [user] = await db.select().from(users).where(eq(users.id, userId));
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!(await compare(parsed.data.password, user.passwordHash))) {
    return NextResponse.json({ error: "That password isn't right." }, { status: 400 });
  }

  await db.transaction(async (tx) => {
    const ownedSessions = tx.select({ id: sessions.id }).from(sessions).where(eq(sessions.userId, userId));

    await tx.delete(catches).where(inArray(catches.sessionId, ownedSessions));
    await tx.delete(sessionMarks).where(inArray(sessionMarks.sessionId, ownedSessions));
    await tx.delete(sessions).where(eq(sessions.userId, userId));
    await tx.delete(marks).where(eq(marks.userId, userId));
    await tx.delete(optionValues).where(eq(optionValues.userId, userId));
    await tx.delete(passwordResetTokens).where(eq(passwordResetTokens.userId, userId));
    await tx.delete(providerUsage).where(eq(providerUsage.userId, userId));
    await tx.delete(users).where(eq(users.id, userId));
  });

  return NextResponse.json({ ok: true });
}
