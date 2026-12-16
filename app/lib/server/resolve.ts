/**
 * Server-only client for Resolve Core (the FTH backend). Used only by the BFF route handlers
 * under app/api/v2. The app key never reaches the browser: it is read from RESOLVE_APP_KEY here,
 * and the end user's session token is forwarded as X-Session from the httpOnly `fth_session` cookie.
 *
 * Never log request or response bodies — they carry PII (names, phones, SSNs).
 */
import type { ErrorCode } from "./contract";

if (typeof window !== "undefined") throw new Error("app/lib/server/resolve.ts is server-only");

export class ResolveError extends Error {
  constructor(
    public status: number,
    public code: ErrorCode | "network" | "not_configured",
    message: string,
    public requestId?: string,
  ) {
    super(message);
  }
}

function config() {
  const base = process.env.RESOLVE_API_URL;
  const key = process.env.RESOLVE_APP_KEY;
  if (!base || !key) throw new ResolveError(503, "not_configured", "RESOLVE_API_URL / RESOLVE_APP_KEY not set");
  return { base: base.replace(/\/+$/, ""), key };
}

export interface CallOpts {
  session?: string | null;
  clientIp?: string | null;
  body?: unknown;
  query?: Record<string, string | undefined>;
}

/** Calls Resolve Core. Throws ResolveError on any non-2xx; returns `undefined` for 204. */
export async function resolve<T = unknown>(method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE", path: string, opts: CallOpts = {}): Promise<T> {
  const { base, key } = config();
  const url = new URL(base + path);
  for (const [k, v] of Object.entries(opts.query ?? {})) if (v !== undefined) url.searchParams.set(k, v);
  const headers: Record<string, string> = { authorization: `Bearer ${key}`, accept: "application/json" };
  if (opts.session) headers["x-session"] = opts.session;
  if (opts.clientIp) headers["x-client-ip"] = opts.clientIp;
  if (opts.body !== undefined) headers["content-type"] = "application/json";

  let res: Response;
  try {
    res = await fetch(url, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body), cache: "no-store" });
  } catch {
    throw new ResolveError(503, "network", "Resolve Core unreachable");
  }
  if (res.status === 204) return undefined as T;
  const text = await res.text();
  let json: unknown = undefined;
  try {
    json = text ? JSON.parse(text) : undefined;
  } catch {
    /* non-JSON body */
  }
  if (!res.ok) {
    const err = (json as { error?: { code?: ErrorCode; message?: string; requestId?: string } } | undefined)?.error;
    throw new ResolveError(res.status, err?.code ?? (res.status === 404 ? "not_found" : "internal"), err?.message ?? `HTTP ${res.status}`, err?.requestId);
  }
  return json as T;
}

export const enc = encodeURIComponent;
