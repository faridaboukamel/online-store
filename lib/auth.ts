import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "./db";
import { hashPassword, verifyPassword } from "./password";

const SESSION_COOKIE = "admin_session";
const SESSION_HOURS = 8;
const MAX_ATTEMPTS = 5;
const ATTEMPT_WINDOW_MINUTES = 15;

const sha256 = (value: string) => createHash("sha256").update(value).digest("hex");

/** Checks the credentials. Five wrong tries lock that email for 15 minutes. */
export async function checkCredentials(email: string, password: string) {
  const since = new Date(Date.now() - ATTEMPT_WINDOW_MINUTES * 60_000);
  const attempts = await db.loginAttempt.count({ where: { email, createdAt: { gte: since } } });
  if (attempts >= MAX_ATTEMPTS) return { error: "Too many attempts. Try again in 15 minutes." };

  // Record first, so parallel guesses are counted too. Cleared again on success.
  await db.loginAttempt.create({ data: { email } });
  const user = await db.adminUser.findUnique({ where: { email } });
  // Do the same slow work for unknown emails, so timing does not reveal which exist.
  const ok = await verifyPassword(password, user?.passwordHash ?? (await dummyHash));
  if (!user || !ok) return { error: "Wrong email or password." };

  await db.loginAttempt.deleteMany({ where: { email } });
  return { user };
}
const dummyHash = hashPassword(randomBytes(16).toString("hex"));

export async function createSession(userId: number): Promise<void> {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_HOURS * 3_600_000);
  await db.adminSession.deleteMany({ where: { expiresAt: { lt: new Date() } } });
  await db.adminSession.create({ data: { tokenHash: sha256(token), userId, expiresAt } });
  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.APP_URL?.startsWith("https://") ?? false,
    path: "/admin",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await db.adminSession.deleteMany({ where: { tokenHash: sha256(token) } });
  store.delete({ name: SESSION_COOKIE, path: "/admin" });
}

/**
 * Call this at the top of every admin page AND every admin action. Server actions
 * are public endpoints, so hiding the button is not protection.
 */
export const requireAdmin = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const session = token
    ? await db.adminSession.findUnique({
        where: { tokenHash: sha256(token) },
        include: { user: { select: { id: true, email: true } } },
      })
    : null;
  if (!session || session.expiresAt < new Date()) redirect("/admin/login");
  return session.user;
});
