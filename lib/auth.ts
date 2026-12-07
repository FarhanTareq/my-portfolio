import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import type { AdminSession } from "@/lib/types";

export const ADMIN_COOKIE = "ft_admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

function envValue(name: string) {
  const raw = process.env[name];
  if (raw == null) return "";
  const value = String(raw).trim();
  if (value.length >= 2) {
    const first = value[0];
    if ((first === '"' || first === "'") && value.endsWith(first)) {
      return value.slice(1, -1);
    }
  }
  return value;
}

function getSecret(name: string) {
  const value = envValue(name);
  if (!value) throw new Error(`${name} is not configured`);
  return value;
}

function encode(data: unknown) {
  return Buffer.from(JSON.stringify(data)).toString("base64url");
}

function decode(value: string): unknown {
  try {
    return JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

function sign(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

function safeEqual(a: string, b: string) {
  const aBuf = Buffer.from(String(a));
  const bBuf = Buffer.from(String(b));
  if (aBuf.length !== bBuf.length) return false;
  return timingSafeEqual(aBuf, bBuf);
}

export function isAdminConfigured() {
  return Boolean(
    envValue("ADMIN_EMAIL") && envValue("ADMIN_PASSWORD") && envValue("ADMIN_SESSION_SECRET"),
  );
}

export function verifyAdminCredentials(email: string, password: string) {
  const adminEmail = envValue("ADMIN_EMAIL");
  const adminPassword = envValue("ADMIN_PASSWORD");
  if (!adminEmail || !adminPassword) return false;
  return (
    safeEqual(String(email).trim().toLowerCase(), adminEmail.toLowerCase()) &&
    safeEqual(String(password), adminPassword)
  );
}

function createSessionToken(payload: Record<string, unknown>) {
  const body = encode({ ...payload, exp: Date.now() + SESSION_TTL_SECONDS * 1000 });
  const signature = sign(body, getSecret("ADMIN_SESSION_SECRET"));
  return `${body}.${signature}`;
}

export function verifySessionToken(token: string | undefined): AdminSession | null {
  if (!token || !token.includes(".")) return null;
  const [body, signature] = token.split(".");
  const expected = sign(body, getSecret("ADMIN_SESSION_SECRET"));
  if (!safeEqual(signature, expected)) return null;
  const payload = decode(body) as AdminSession | null;
  if (!payload?.exp || payload.exp < Date.now() || payload.role !== "admin") return null;
  return payload;
}

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  };
}

export async function createAdminSession(email: string) {
  const store = await cookies();
  const token = createSessionToken({ role: "admin", email: email.trim().toLowerCase() });
  store.set(ADMIN_COOKIE, token, cookieOptions());
}

export async function clearAdminSession() {
  const store = await cookies();
  store.set(ADMIN_COOKIE, "", { ...cookieOptions(), maxAge: 0 });
}

export async function getAdminSession(): Promise<AdminSession | null> {
  try {
    const store = await cookies();
    return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
  } catch {
    return null;
  }
}

export class UnauthorizedError extends Error {
  constructor() {
    super("Unauthorized");
    this.name = "UnauthorizedError";
  }
}

export async function requireAdminSession() {
  const session = await getAdminSession();
  if (!session) throw new UnauthorizedError();
  return session;
}
