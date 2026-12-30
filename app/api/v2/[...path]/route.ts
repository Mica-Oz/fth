/**
 * FTH BFF (live data mode). The browser only ever talks to these routes; they call Resolve Core
 * with the server-held app key and forward the user's session from the httpOnly `fth_session` cookie.
 *
 *   GET  state                    session user + case + activity + documents + purchase + booking
 *   GET  report                   report (detail withheld by Resolve unless paid)
 *   GET  availability             open strategy-call slots
 *   GET  documents/:id            302 to a short-lived download URL
 *   POST auth/signup              create user, text a verify code
 *   POST auth/code                passwordless sign-in: text/email a code
 *   POST auth/resend              resend the pending code
 *   POST auth/verify              check the code → session cookie
 *   POST auth/password            password sign-in → code challenge
 *   POST auth/signout | auth/revoke-all
 *   POST case                     create-or-update owedRange / filingType / state
 *   PUT  case/taxpayer            taxpayer details (encrypted at rest by Resolve)
 *   POST case/8821                sign + submit Form 8821 (Resolve fills, stores and faxes it)
 *   POST case/revoke-8821         records the revocation request (stub until Resolve has an endpoint)
 *   POST case/report-viewed
 *   GET  pay/card-config          public values for the in-page card form
 *   POST pay/card                 charge a one-time card token → ok, or why not
 *   POST checkout                 → { redirectUrl } (hosted payment page, fallback)
 *   POST bookings | bookings/cancel
 *
 * Not part of the static prototype export (STATIC_EXPORT=1 deletes app/api).
 */
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import * as C from "@/app/lib/server/contract";
import { enc, resolve, ResolveError } from "@/app/lib/server/resolve";
import { clearPending, clearSession, clientIp, getPending, getSession, setPending, setSession, type Pending } from "@/app/lib/server/session";
import { friendly, maskEmail, maskPhone, SIGNED_OUT, snapshot, toAvailability, toE164, toReport, type ErrorContext } from "@/app/lib/server/view";

export const dynamic = "force-dynamic";

const BRAND = "fth";
/** Version of the 8821 consent copy shown on /start (steps.tsx StepReview). Bump when that text changes. */
const CONSENT_TEXT_VERSION = "fth-8821-2026-12";
const LIVE = process.env.NEXT_PUBLIC_DATA_MODE === "live";

type Ctx = { req: NextRequest; session: string | null; ip: string | null; params: string[] };
type Handler = (ctx: Ctx) => Promise<NextResponse>;

const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "cache-control": "no-store" } });
const fail = (e: unknown, ctx: ErrorContext) => {
  const f = friendly(e, ctx);
  if (!(e instanceof ResolveError)) console.error("[bff] unexpected error", ctx, e instanceof Error ? e.name : typeof e); // no message: may hold PII
  const res = json({ ok: false, error: f.error, code: f.code }, f.status);
  if (f.code === "unauthorized" && ctx !== "verify" && ctx !== "password") clearSession(res);
  return res;
};
const bad = (error = "Some details don't look right. Please check and try again.") => json({ ok: false, error, code: "bad_request" }, 400);
const needSession = () => json({ ok: false, error: "Please sign in to continue.", code: "unauthorized" }, 401);

async function body<T extends z.ZodTypeAny>(req: NextRequest, schema: T): Promise<z.infer<T> | null> {
  try {
    const r = schema.safeParse(await req.json());
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}

const call = <T>(ctx: Ctx, method: "GET" | "POST" | "PUT" | "PATCH", path: string, b?: unknown, query?: Record<string, string | undefined>) =>
  resolve<T>(method, path, { session: ctx.session, clientIp: ctx.ip, body: b, query });

/** The session user's case (newest). */
async function myCase(ctx: Ctx): Promise<C.Case | null> {
  const r = await call<C.Page<C.Case>>(ctx, "GET", "/v1/cases/mine");
  return r.items.slice().sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0] ?? null;
}

async function ensureCase(ctx: Ctx, patch: { filingType?: C.FilingType; owedRange?: C.OwedRange | null; state?: string | null } = {}) {
  const c = await myCase(ctx);
  if (!c) {
    const reqBody = C.CreateCaseRequest.parse({
      brand: BRAND,
      filingType: patch.filingType ?? "individual",
      owedRange: patch.owedRange ?? undefined,
      state: patch.state ?? undefined,
    });
    return call<C.Case>(ctx, "POST", "/v1/cases", reqBody);
  }
  const diff: Record<string, unknown> = {};
  if (patch.filingType && patch.filingType !== c.filingType) diff.filingType = patch.filingType;
  if (patch.owedRange !== undefined && patch.owedRange !== c.owedRange) diff.owedRange = patch.owedRange;
  if (patch.state !== undefined && patch.state !== c.state) diff.state = patch.state;
  if (!Object.keys(diff).length) return c;
  return call<C.Case>(ctx, "PATCH", `/v1/cases/${enc(c.id)}`, C.UpdateCaseRequest.parse(diff));
}

const all = async <T,>(p: Promise<C.Page<T>>) => (await p.catch(() => ({ items: [] as T[], cursor: null }))).items;

/** Completes sign-in: sets the session cookie, clears the pending code. */
function signedIn(r: C.SessionResponse, next: string) {
  const res = json({ ok: true, next });
  setSession(res, r.token, r.session.absoluteExpiresAt);
  clearPending(res);
  return res;
}

/* ====================================================================== */

const GETS: Record<string, Handler> = {
  async state(ctx) {
    if (!ctx.session) return json(SIGNED_OUT);
    try {
      const me = await call<{ user: C.User }>(ctx, "GET", "/v1/auth/session");
      const c = await myCase(ctx);
      if (!c) return json(snapshot({ user: me.user, c: null, events: [], docs: [], payments: [], bookings: [], specialists: {}, ssnLast4: null }));
      const id = enc(c.id);
      const [events, docs, payments, bookings] = await Promise.all([
        all(call<C.Page<C.CaseEvent>>(ctx, "GET", `/v1/cases/${id}/events`, undefined, { limit: "100" })),
        all(call<C.Page<C.Document>>(ctx, "GET", `/v1/cases/${id}/documents`)),
        all(call<C.Page<C.Payment>>(ctx, "GET", `/v1/cases/${id}/payments`)),
        all(call<C.Page<C.Booking>>(ctx, "GET", `/v1/cases/${id}/bookings`)),
      ]);
      let specialists: Record<string, string> = {};
      if (bookings.some((b) => b.status === "booked")) {
        const av = await call<C.AvailabilityResponse>(ctx, "GET", "/v1/bookings/availability").catch(() => null);
        specialists = Object.fromEntries((av?.specialists ?? []).map((s) => [s.id, s.name]));
      }
      return json(snapshot({ user: me.user, c, events, docs, payments, bookings, specialists, ssnLast4: c.taxpayer?.ssnLast4 ?? null }));
    } catch (e) {
      if (e instanceof ResolveError && e.code === "unauthorized") {
        const res = json(SIGNED_OUT);
        clearSession(res);
        return res;
      }
      return fail(e, "general");
    }
  },

  async report(ctx) {
    if (!ctx.session) return needSession();
    try {
      const c = await myCase(ctx);
      if (!c) return json({ ok: true, report: null });
      const raw = await call<C.ReportResponse>(ctx, "GET", `/v1/cases/${enc(c.id)}/report`).catch((e) => {
        if (e instanceof ResolveError && (e.code === "not_found" || e.code === "precondition_failed")) return null;
        throw e;
      });
      return json({ ok: true, report: raw ? toReport(raw, c.taxpayer?.ssnLast4 ?? null) : null });
    } catch (e) {
      return fail(e, "general");
    }
  },

  /** Public values for the in-page card form; `card: null` means use the hosted payment page. */
  async "pay/card-config"(ctx) {
    if (!ctx.session) return needSession();
    try {
      const r = await call<{ card: { provider: string; environment: string; apiLoginId: string; clientKey: string } | null }>(ctx, "GET", "/v1/payments/card-config");
      return json({ ok: true, card: r.card });
    } catch (e) {
      if (e instanceof ResolveError) return json({ ok: true, card: null }); // fall back to the hosted page
      return fail(e, "checkout");
    }
  },

  async availability(ctx) {
    if (!ctx.session) return needSession();
    try {
      const now = new Date();
      const to = new Date(now.getTime() + 7 * 86400_000);
      const av = await call<C.AvailabilityResponse>(ctx, "GET", "/v1/bookings/availability", undefined, { from: now.toISOString(), to: to.toISOString() });
      return json({ ok: true, availability: toAvailability(av), specialists: av.specialists.map((s) => ({ id: s.id, name: s.name, title: s.title })) });
    } catch (e) {
      return fail(e, "booking");
    }
  },

  async documents(ctx) {
    const id = ctx.params[1];
    if (!ctx.session) return NextResponse.redirect(new URL("/login", ctx.req.url));
    if (!id || !C.Id.safeParse(id).success) return bad();
    try {
      const c = await myCase(ctx);
      if (!c) return json({ ok: false, error: "No case yet." }, 404);
      // the report file comes with the paid full report; unpaid clients get the on-screen summary only
      const docs = await all(call<C.Page<C.Document>>(ctx, "GET", `/v1/cases/${enc(c.id)}/documents`));
      if (docs.find((x) => x.id === id)?.kind === "report") {
        const payments = await all(call<C.Page<C.Payment>>(ctx, "GET", `/v1/cases/${enc(c.id)}/payments`));
        if (!payments.some((x) => x.status === "succeeded")) return NextResponse.redirect(new URL("/checkout?plan=unlock", ctx.req.url));
      }
      const r = await call<{ download: C.PresignedUrl }>(ctx, "GET", `/v1/cases/${enc(c.id)}/documents/${enc(id)}/download`);
      return NextResponse.redirect(r.download.url, 302);
    } catch (e) {
      return fail(e, "general");
    }
  },
};

/* ---------------- auth ---------------- */
const US_PHONE = z.string().refine((v) => !!toE164(v), "phone");

const POSTS: Record<string, Handler> = {
  async "auth/signup"(ctx) {
    const b = await body(
      ctx.req,
      z.object({ firstName: z.string().trim().min(1).max(100), lastName: z.string().trim().min(1).max(100), email: z.string(), phone: US_PHONE, password: z.string() }),
    );
    if (!b) return bad();
    const phone = toE164(b.phone)!;
    const signup = C.SignupRequest.safeParse({ email: b.email, phone, name: { first: b.firstName, last: b.lastName }, password: b.password });
    if (!signup.success) return bad("Some details don't look right. Check your email, phone number and password.");
    try {
      await call(ctx, "POST", "/v1/auth/signup", signup.data);
      await call(ctx, "POST", "/v1/auth/code", C.RequestCodeRequest.parse({ purpose: "verify", channel: "sms", destination: phone }));
      const pending: Pending = { purpose: "verify", channel: "sms", destination: phone, masked: maskPhone(phone), next: "/start" };
      const res = json({ ok: true, masked: pending.masked });
      setPending(res, pending);
      clearSession(res);
      return res;
    } catch (e) {
      return fail(e, "signup");
    }
  },

  /** Passwordless sign-in: `destination` is an email or a US mobile number. Same reply either way (no enumeration). */
  async "auth/code"(ctx) {
    const b = await body(ctx.req, z.object({ destination: z.string().trim().min(3).max(254) }));
    if (!b) return bad();
    const phone = toE164(b.destination);
    const email = phone ? null : C.Email.safeParse(b.destination);
    if (!phone && !email?.success) return bad("Enter the email or mobile number on your account.");
    const channel = phone ? "sms" : "email";
    const destination = phone ?? email!.data!;
    try {
      await call(ctx, "POST", "/v1/auth/code", C.RequestCodeRequest.parse({ purpose: "signin", channel, destination }));
      const pending: Pending = { purpose: "signin", channel, destination, masked: phone ? maskPhone(phone) : maskEmail(destination), next: "/dashboard" };
      const res = json({ ok: true, masked: pending.masked, channel });
      setPending(res, pending);
      return res;
    } catch (e) {
      return fail(e, "code");
    }
  },

  async "auth/resend"(ctx) {
    const p = getPending(ctx.req);
    if (!p) return json({ ok: false, error: "Your code has expired. Start again to get a new one.", code: "expired" }, 410);
    if (p.challenge || !p.channel || !p.destination)
      return json({ ok: false, error: "To get a new code, sign in with your password again.", code: "restart" }, 409);
    try {
      await call(ctx, "POST", "/v1/auth/code", C.RequestCodeRequest.parse({ purpose: p.purpose, channel: p.channel, destination: p.destination }));
      return json({ ok: true, masked: p.masked });
    } catch (e) {
      return fail(e, "code");
    }
  },

  async "auth/verify"(ctx) {
    const b = await body(ctx.req, z.object({ code: z.string().regex(/^\d{6}$/) }));
    if (!b) return bad("Enter all 6 digits of the code.");
    const p = getPending(ctx.req);
    if (!p) return json({ ok: false, error: "Your code has expired. Start again to get a new one.", code: "expired" }, 410);
    const v = C.VerifyCodeRequest.safeParse(
      p.challenge ? { purpose: "signin", code: b.code, challenge: p.challenge } : { purpose: p.purpose, code: b.code, channel: p.channel, destination: p.destination },
    );
    if (!v.success) return bad();
    try {
      const r = await call<C.SessionResponse>(ctx, "POST", "/v1/auth/code/verify", v.data);
      return signedIn({ ...r, token: r.token }, p.next);
    } catch (e) {
      return fail(e, "verify");
    }
  },

  async "auth/password"(ctx) {
    const b = await body(ctx.req, C.PasswordSigninRequest);
    if (!b) return bad("Enter your email and password.");
    try {
      const r = await call<C.SessionResponse | { challenge: string; channel: C.CodeChannel; destinationMasked: string }>(ctx, "POST", "/v1/auth/password/signin", b);
      if ("token" in r) return signedIn(r, "/dashboard");
      const res = json({ ok: true, next: "code", masked: r.destinationMasked });
      setPending(res, { purpose: "signin", challenge: r.challenge, masked: r.destinationMasked, next: "/dashboard" });
      return res;
    } catch (e) {
      return fail(e, "password");
    }
  },

  async "auth/signout"(ctx) {
    if (ctx.session) await call(ctx, "POST", "/v1/auth/signout").catch(() => undefined);
    const res = json({ ok: true });
    clearSession(res);
    clearPending(res);
    return res;
  },

  async "auth/revoke-all"(ctx) {
    if (!ctx.session) return needSession();
    try {
      await call(ctx, "POST", "/v1/auth/revoke-all");
      const res = json({ ok: true });
      clearSession(res);
      return res;
    } catch (e) {
      return fail(e, "general");
    }
  },

  /* ---------------- case ---------------- */
  async case(ctx) {
    if (!ctx.session) return needSession();
    const b = await body(
      ctx.req,
      z.object({ filingType: C.FilingType.optional(), owedRange: C.OwedRange.nullable().optional(), state: C.UsState.nullable().optional() }),
    );
    if (!b) return bad();
    try {
      const c = await ensureCase(ctx, b);
      return json({ ok: true, caseId: c.id });
    } catch (e) {
      return fail(e, "case");
    }
  },

  async "case/8821"(ctx) {
    if (!ctx.session) return needSession();
    const b = await body(ctx.req, z.object({ signature: z.string().startsWith("data:image/png;base64,"), typedName: z.string(), consent: z.literal(true) }));
    if (!b) return bad("Draw your signature and type your name to sign.");
    const req = C.Form8821Request.safeParse({
      signaturePng: b.signature.slice("data:image/png;base64,".length),
      typedName: b.typedName,
      signer: "taxpayer",
      consent: { accepted: true, textVersion: CONSENT_TEXT_VERSION },
    });
    if (!req.success) return bad("Draw your signature and type your name to sign.");
    try {
      const c = await myCase(ctx);
      if (!c) return json({ ok: false, error: "We need your details before you can sign. Go back a step.", code: "precondition_failed" }, 412);
      await call(ctx, "POST", `/v1/cases/${enc(c.id)}/forms/8821`, req.data);
      return json({ ok: true });
    } catch (e) {
      return fail(e, "8821");
    }
  },

  /** Stub: Resolve Core has no revoke endpoint yet. Records a client event so staff see the request. */
  async "case/revoke-8821"(ctx) {
    if (!ctx.session) return needSession();
    try {
      const c = await myCase(ctx);
      if (!c) return bad();
      await call(ctx, "POST", `/v1/cases/${enc(c.id)}/events`, C.AppendEventRequest.parse({ type: "client.revoke_8821_requested", data: {} }));
      return json({ ok: true });
    } catch (e) {
      return fail(e, "case");
    }
  },

  async "case/report-viewed"(ctx) {
    if (!ctx.session) return needSession();
    try {
      const c = await myCase(ctx);
      if (c) await call(ctx, "POST", `/v1/cases/${enc(c.id)}/events`, C.AppendEventRequest.parse({ type: "client.report_viewed", data: {} }));
      return json({ ok: true });
    } catch (e) {
      return fail(e, "case");
    }
  },

  /** Client upload (an IRS notice). Proxied so the browser never needs the presigned URL or CORS on the bucket. */
  async documents(ctx) {
    if (!ctx.session) return needSession();
    let file: File | null = null;
    try {
      const f = (await ctx.req.formData()).get("file");
      file = f instanceof File ? f : null;
    } catch {
      /* not multipart */
    }
    const types: Record<string, "application/pdf" | "image/png" | "image/jpeg"> = { "application/pdf": "application/pdf", "image/png": "image/png", "image/jpeg": "image/jpeg" };
    if (!file || !types[file.type]) return bad("Upload a PDF, JPG or PNG.");
    if (file.size > 20 * 1024 * 1024) return bad("That file is over 20 MB.");
    const ext = file.type === "application/pdf" ? "pdf" : file.type === "image/png" ? "png" : "jpg";
    const base = file.name.replace(/\.[^.]*$/, "").replace(/[^A-Za-z0-9._ -]/g, "").replace(/^[^A-Za-z0-9]+/, "").slice(0, 100) || "notice";
    try {
      const c = await myCase(ctx);
      if (!c) return bad();
      const created = await call<{ document: C.Document; upload: C.PresignedUrl }>(ctx, "POST", `/v1/cases/${enc(c.id)}/documents`, {
        kind: "other",
        filename: `${base}.${ext}`,
        contentType: types[file.type],
      });
      const put = await fetch(created.upload.url, { method: "PUT", headers: created.upload.headers, body: Buffer.from(await file.arrayBuffer()) });
      if (!put.ok) return json({ ok: false, error: "That file didn't upload. Please try again.", code: "internal" }, 502);
      await call(ctx, "POST", `/v1/cases/${enc(c.id)}/documents/${enc(created.document.id)}/complete`);
      return json({ ok: true });
    } catch (e) {
      return fail(e, "general");
    }
  },

  /* ---------------- payments + bookings ---------------- */
  async checkout(ctx) {
    if (!ctx.session) return needSession();
    const b = await body(ctx.req, z.object({ plan: C.Plan }));
    if (!b) return bad();
    const origin = publicOrigin(ctx.req);
    try {
      const c = await myCase(ctx);
      if (!c) return json({ ok: false, error: "Sign your Form 8821 first, then you can add this.", code: "precondition_failed" }, 412);
      const req = C.CheckoutRequest.parse({
        caseId: c.id,
        plan: b.plan,
        successUrl: `${origin}/book?from=checkout`,
        cancelUrl: `${origin}/checkout?plan=${b.plan}&cancelled=1`,
      });
      const r = await call<C.CheckoutResponse>(ctx, "POST", "/v1/checkout", req);
      if (!r.redirectUrl) return json({ ok: false, error: "Payments aren't available right now. Please try again later.", code: "provider_not_configured" }, 501);
      return json({ ok: true, redirectUrl: r.redirectUrl });
    } catch (e) {
      return fail(e, "checkout");
    }
  },

  /** In-page card form: the browser sends a one-time token from the payment partner, never card numbers. */
  async "pay/card"(ctx) {
    if (!ctx.session) return needSession();
    const b = await body(
      ctx.req,
      z.object({
        plan: C.Plan,
        token: z.object({ descriptor: z.string().min(1).max(100), value: z.string().min(1).max(8000) }),
        firstName: z.string().trim().min(1).max(50),
        lastName: z.string().trim().min(1).max(50),
        zip: z.string().trim().regex(/^\d{5}$/),
      }),
    );
    if (!b) return bad("Check your card details and try again.");
    try {
      const c = await myCase(ctx);
      if (!c) return json({ ok: false, error: "Sign your Form 8821 first, then you can add this.", code: "precondition_failed" }, 412);
      const r = await call<{ outcome: "approved" | "declined" | "held" | "error"; message: string }>(ctx, "POST", "/v1/payments/card", {
        caseId: c.id,
        plan: b.plan,
        token: b.token,
        billing: { firstName: b.firstName, lastName: b.lastName, zip: b.zip },
      });
      if (r.outcome === "approved") return json({ ok: true });
      return json({ ok: false, error: r.message, code: r.outcome }, 402);
    } catch (e) {
      return fail(e, "checkout");
    }
  },

  async bookings(ctx) {
    if (!ctx.session) return needSession();
    const b = await body(ctx.req, C.CreateBookingRequest.extend({ replaces: C.Id.optional() }));
    if (!b) return bad("Pick a day and time.");
    const { replaces, ...req } = b;
    try {
      const c = await myCase(ctx);
      if (!c) return bad();
      await call(ctx, "POST", `/v1/cases/${enc(c.id)}/bookings`, req);
      if (replaces) await call(ctx, "POST", `/v1/cases/${enc(c.id)}/bookings/${enc(replaces)}/cancel`, { reason: "rescheduled" }).catch(() => undefined);
      return json({ ok: true });
    } catch (e) {
      return fail(e, "booking");
    }
  },

  async "bookings/cancel"(ctx) {
    if (!ctx.session) return needSession();
    const b = await body(ctx.req, z.object({ bookingId: C.Id }));
    if (!b) return bad();
    try {
      const c = await myCase(ctx);
      if (!c) return bad();
      await call(ctx, "POST", `/v1/cases/${enc(c.id)}/bookings/${enc(b.bookingId)}/cancel`, C.CancelBookingRequest.parse({}));
      return json({ ok: true });
    } catch (e) {
      return fail(e, "booking");
    }
  },
};

/* ---------------- taxpayer ---------------- */
const Details = z.object({
  filing: C.FilingType,
  firstName: z.string(),
  lastName: z.string(),
  ssn: z.string().optional().default(""),
  dob: z.string().optional().default(""),
  street: z.string(),
  apt: z.string().optional().default(""),
  city: z.string(),
  state: z.string(),
  zip: z.string(),
  phone: z.string().optional().default(""),
  spouseFirst: z.string().optional().default(""),
  spouseLast: z.string().optional().default(""),
  spouseSsn: z.string().optional().default(""),
  spouseEmail: z.string().optional().default(""),
  businessName: z.string().optional().default(""),
  ein: z.string().optional().default(""),
  entityType: z.string().optional().default(""),
  title: z.string().optional().default(""),
});
const digits = (v: string) => v.replace(/\D/g, "");
const isoDob = (v: string) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(v);
  return m ? `${m[3]}-${m[1]}-${m[2]}` : undefined;
};

const PUTS: Record<string, Handler> = {
  async "case/taxpayer"(ctx) {
    if (!ctx.session) return needSession();
    const d = await body(ctx.req, Details);
    if (!d) return bad();
    const biz = d.filing === "business";
    const ENTITY: Record<string, C.EntityTypeT> = { sole: "sole_prop", partnership: "partnership", scorp: "s_corp", ccorp: "c_corp" };
    const req = C.PutTaxpayerRequest.safeParse({
      legalName: { first: d.firstName, last: d.lastName },
      ssn: biz ? undefined : digits(d.ssn),
      dob: biz ? undefined : isoDob(d.dob),
      phone: toE164(d.phone) ?? undefined,
      address: { line1: d.street, line2: d.apt || undefined, city: d.city, state: d.state.toUpperCase(), zip: d.zip },
      spouse: d.filing === "joint" ? { legalName: { first: d.spouseFirst, last: d.spouseLast }, ssn: digits(d.spouseSsn) } : undefined,
      business: biz ? { name: d.businessName, ein: digits(d.ein), entityType: ENTITY[d.entityType] ?? "other", signerTitle: d.title || undefined } : undefined,
    });
    if (!req.success) return bad("Some of your details don't look right. Check them and try again.");
    try {
      const c = await ensureCase(ctx, { filingType: d.filing, state: req.data.address.state });
      await call(ctx, "PUT", `/v1/cases/${enc(c.id)}/taxpayer`, req.data);
      return json({ ok: true });
    } catch (e) {
      return fail(e, "taxpayer");
    }
  },
};

/* ====================================================================== */

/**
 * True when the browser's Origin is the host this request was addressed to. Behind a CDN/proxy
 * (Amplify, CloudFront) `req.nextUrl` can carry the internal host, so compare against the Host and
 * X-Forwarded-Host headers instead; a page on another site cannot set either.
 */
function sameOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  let host: string;
  try {
    host = new URL(origin).host.toLowerCase();
  } catch {
    return false;
  }
  const ours = [req.headers.get("x-forwarded-host"), req.headers.get("host"), req.nextUrl.host]
    .flatMap((h) => (h ?? "").split(","))
    .map((h) => h.trim().toLowerCase())
    .filter(Boolean);
  return ours.includes(host);
}

/**
 * The address the visitor is using. Behind Amplify/CloudFront `req.nextUrl.origin` is the internal
 * host, which the payment provider cannot send people back to. The Origin header has already passed
 * `sameOrigin`; without one, fall back to the forwarded host.
 */
function publicOrigin(req: NextRequest): string {
  const origin = req.headers.get("origin");
  if (origin && sameOrigin(req)) {
    try {
      return new URL(origin).origin;
    } catch {
      /* fall through */
    }
  }
  const host = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(",")[0]!.trim();
  if (!host) return req.nextUrl.origin;
  const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host);
  return `${local ? "http" : "https"}://${host}`;
}

function dispatch(table: Record<string, Handler>) {
  return async (req: NextRequest, { params }: { params: Promise<{ path: string[] }> }) => {
    if (!LIVE) return json({ ok: false, error: "Not available in prototype mode", code: "not_found" }, 404);
    const parts = (await params).path ?? [];
    const ctx: Ctx = { req, session: getSession(req), ip: clientIp(req), params: parts };
    // exact match ("auth/signup"); "documents/:id" is the only parameterised route
    const h = table[parts.join("/")] ?? (parts.length === 2 && parts[0] === "documents" ? table.documents : undefined);
    if (!h) return json({ ok: false, error: "Not found", code: "not_found" }, 404);
    // same-origin check for state-changing calls (SameSite=Lax already blocks cross-site POST cookies)
    if (req.method !== "GET") {
      if (!sameOrigin(req)) return json({ ok: false, error: "Bad origin", code: "forbidden" }, 403);
    }
    return h(ctx);
  };
}

export const GET = dispatch(GETS);
export const POST = dispatch(POSTS);
export const PUT = dispatch(PUTS);
