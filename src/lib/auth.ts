import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { and, eq, gt } from "drizzle-orm";
import { scryptSync, timingSafeEqual, randomBytes } from "crypto";
import { getDb } from "@/lib/db";
import { userSessions, users } from "@/lib/db/schema";
import { appEnv } from "@/lib/env";

export const AUTH_COOKIE_NAME = "daihuo_saas_session";
const SESSION_DAYS = appEnv.sessionDays;

export type CurrentUser = typeof users.$inferSelect;

function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hashed = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hashed}`;
}

function verifyPassword(password: string, storedHash: string) {
  const [salt, original] = storedHash.split(":");
  if (!salt || !original) return false;
  const hashedBuffer = scryptSync(password, salt, 64);
  const originalBuffer = Buffer.from(original, "hex");
  if (hashedBuffer.length !== originalBuffer.length) return false;
  return timingSafeEqual(hashedBuffer, originalBuffer);
}

function normalizeEmail(email: string) {
  return email.trim().toLowerCase();
}

async function setSessionCookie(token: string, expiresAt: Date) {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: appEnv.authCookieSecure,
    path: "/",
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE_NAME);
}

export async function createSession(userId: string) {
  const db = getDb();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  const token = randomBytes(32).toString("hex");

  await db.insert(userSessions).values({
    userId,
    token,
    expiresAt,
  });

  await setSessionCookie(token, expiresAt);
  return { token, expiresAt };
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;

  const db = getDb();
  const result = await db
    .select({
      user: users,
      sessionId: userSessions.id,
      expiresAt: userSessions.expiresAt,
    })
    .from(userSessions)
    .innerJoin(users, eq(userSessions.userId, users.id))
    .where(and(eq(userSessions.token, token), gt(userSessions.expiresAt, new Date())));

  if (result.length === 0) {
    await clearSessionCookie();
    return null;
  }

  return result[0].user;
}

export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) {
    redirect("/login");
  }
  return user;
}

export function isAdminUser(email: string) {
  const normalized = email.trim().toLowerCase();
  return appEnv.adminEmails.includes(normalized) || normalized.includes("admin");
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
  companyName?: string;
}) {
  const db = getDb();
  const email = normalizeEmail(input.email);

  const existing = await db.select().from(users).where(eq(users.email, email));
  if (existing.length > 0) {
    throw new Error("这个邮箱已经注册过了，请直接登录");
  }

  const inserted = await db
    .insert(users)
    .values({
      name: input.name.trim(),
      email,
      passwordHash: hashPassword(input.password),
      companyName: input.companyName?.trim() || null,
      plan: "trial",
      credits: 10,
      status: "active",
      updatedAt: new Date(),
    })
    .returning();

  return inserted[0];
}

export async function loginUser(input: { email: string; password: string }) {
  const db = getDb();
  const email = normalizeEmail(input.email);
  const result = await db.select().from(users).where(eq(users.email, email));
  const user = result[0];

  if (!user || !verifyPassword(input.password, user.passwordHash)) {
    throw new Error("邮箱或密码不对");
  }

  if (user.status !== "active") {
    throw new Error("当前账号已被停用");
  }

  return user;
}

export async function logoutCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return;

  const db = getDb();
  await db.delete(userSessions).where(eq(userSessions.token, token));
  await clearSessionCookie();
}
