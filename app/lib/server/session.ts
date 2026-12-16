/** Cookies the BFF owns. Both are httpOnly; the browser never sees a session token or OTP target. */
import type { NextRequest, NextResponse } from "next/server";

if (typeof window !== "undefined") throw new Error("app/lib/server/session.ts is server-only");

export const SESSION_COOKIE = "fth_session";
/** Where the pending one-time code went (or the password-sign-in challenge). 10 minutes. */
export const PENDING_COOKIE = "fth_pending";

const secure = process.env.NODE_ENV === "production";
const base = { httpOnly: true, secure, sameSite: "lax" as const, path: "/" };

export interface Pending {
  purpose: "signin" | "verify";
  channel?: "sms" | "email";
  destination?: string;
  challenge?: string;
  masked: string;
  /** Where to go after the code checks out. */
  next: "/start" | "/dashboard";
}

export const getSession = (req: NextRequest) => req.cookies.get(SESSION_COOKIE)?.value ?? null;

export function setSession(res: NextResponse, token: string, absoluteExpiresAt?: string) {
  const maxAge = absoluteExpiresAt ? Math.max(60, Math.floor((Date.parse(absoluteExpiresAt) - Date.now()) / 1000)) : 12 * 3600;
  res.cookies.set(SESSION_COOKIE, token, { ...base, maxAge });
}

export const clearSession = (res: NextResponse) => res.cookies.set(SESSION_COOKIE, "", { ...base, maxAge: 0 });

export function getPending(req: NextRequest): Pending | null {
  const raw = req.cookies.get(PENDING_COOKIE)?.value;
  if (!raw) return null;
  try {
    return JSON.parse(Buffer.from(raw, "base64url").toString("utf8")) as Pending;
  } catch {
    return null;
  }
}

export const setPending = (res: NextResponse, p: Pending) =>
  res.cookies.set(PENDING_COOKIE, Buffer.from(JSON.stringify(p)).toString("base64url"), { ...base, maxAge: 600 });

export const clearPending = (res: NextResponse) => res.cookies.set(PENDING_COOKIE, "", { ...base, maxAge: 0 });

export const clientIp = (req: NextRequest) => req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || null;
