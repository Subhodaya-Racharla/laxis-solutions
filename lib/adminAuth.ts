import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const COOKIE = "laxis_admin";
const MAX_AGE_SECONDS = 60 * 60 * 12;
const MIN_PASSWORD_LENGTH = 12;

// No fallback on purpose: if either value is missing, admin login stays off.
function config() {
  const password = process.env.ADMIN_PASSWORD?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!password || password.length < MIN_PASSWORD_LENGTH || !serviceKey) {
    return null;
  }
  // Changing the password or the service key signs everyone out.
  return { password, key: `${serviceKey}:${password}` };
}

const sign = (value: string, key: string) =>
  createHmac("sha256", key).update(value).digest();

export const isAdminConfigured = () => config() !== null;

export function checkPassword(input: unknown): boolean {
  const c = config();
  if (!c || typeof input !== "string") return false;
  return timingSafeEqual(sign(input.trim(), c.key), sign(c.password, c.key));
}

export function startSession() {
  const c = config();
  if (!c) throw new Error("Admin login is not configured.");
  const expires = String(Date.now() + MAX_AGE_SECONDS * 1000);
  const signature = sign(`session:${expires}`, c.key).toString("hex");
  cookies().set(COOKIE, `${expires}.${signature}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export function endSession() {
  cookies().delete(COOKIE);
}

export function isAdmin(): boolean {
  const c = config();
  const [expires, signature] = (cookies().get(COOKIE)?.value ?? "").split(".");
  if (!c || !expires || !signature) return false;
  const given = Buffer.from(signature, "hex");
  const expected = sign(`session:${expires}`, c.key);
  return (
    given.length === expected.length &&
    timingSafeEqual(given, expected) &&
    Number(expires) > Date.now()
  );
}
