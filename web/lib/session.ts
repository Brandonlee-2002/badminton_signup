import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createAdminToken, isValidAdminToken, safeEqual } from "./admin-token";

const ADMIN_COOKIE = "admin_session";
const ONE_WEEK = 60 * 60 * 24 * 7;
const ONE_YEAR = 60 * 60 * 24 * 365;

const cookieOptions = {
  httpOnly: true, // Scripts in the page can't read it.
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  path: "/",
} as const;

function requireSetting(name: "ADMIN_PASSWORD" | "SESSION_SECRET"): string {
  const value = process.env[name];
  if (!value) throw new Error(`Set ${name} before using the organizer pages.`);
  return value;
}

// Organizer

export function isAdminPassword(password: string): boolean {
  return safeEqual(password, requireSetting("ADMIN_PASSWORD"));
}

export async function startAdminSession(): Promise<void> {
  const token = createAdminToken(
    Date.now() + ONE_WEEK * 1000,
    requireSetting("SESSION_SECRET"),
  );
  (await cookies()).set(ADMIN_COOKIE, token, { ...cookieOptions, maxAge: ONE_WEEK });
}

export async function endAdminSession(): Promise<void> {
  (await cookies()).delete(ADMIN_COOKIE);
}

/**
 * Sends anyone who isn't signed in to the login page. Every organizer page and
 * every organizer action must call this, because actions can be called directly.
 */
export async function requireAdmin(): Promise<void> {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token || !isValidAdminToken(token, requireSetting("SESSION_SECRET"), Date.now())) {
    redirect("/admin/login");
  }
}

// Players: one cookie per session holds the private token for that signup.

function signupCookie(publicCode: string): string {
  return `signup_${publicCode}`;
}

export async function getSignupToken(publicCode: string): Promise<string | undefined> {
  return (await cookies()).get(signupCookie(publicCode))?.value;
}

export async function saveSignupToken(publicCode: string, token: string): Promise<void> {
  (await cookies()).set(signupCookie(publicCode), token, { ...cookieOptions, maxAge: ONE_YEAR });
}

export async function clearSignupToken(publicCode: string): Promise<void> {
  (await cookies()).delete(signupCookie(publicCode));
}
