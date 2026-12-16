/**
 * Maps Resolve Core records to the slim view model the browser gets (app/lib/fth/types.ts),
 * and Resolve errors to friendly copy. Server-only.
 */
import { STATUS_LABEL, type TaxYear } from "@/app/lib/sample";
import type { Availability, DocItem, FthUser, LiveSnapshot, ReportView } from "@/app/lib/fth/types";
import type { Consult, Purchase } from "@/app/lib/proto";
import type { AvailabilityResponse, Booking, Case, CaseEvent, Document, Payment, ReportResponse, TaxYearSummary, User } from "./contract";
import { ResolveError } from "./resolve";

if (typeof window !== "undefined") throw new Error("app/lib/server/view.ts is server-only");

export const BOOKING_TZ = "America/Chicago";

/* ---------------- people ---------------- */
const fmtPhone = (e164: string | null) => {
  const d = (e164 ?? "").replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : "";
};
export const maskPhone = (e164: string | null) => {
  const d = (e164 ?? "").replace(/\D/g, "");
  return d.length >= 4 ? `(•••) •••-${d.slice(-4)}` : "(•••) •••-••••";
};
export const maskEmail = (email: string) => {
  const [u, dom] = email.split("@");
  return dom ? `${u.slice(0, 1)}•••@${dom}` : "your email";
};
/** US 10-digit (any formatting) → E.164. */
export const toE164 = (v: string) => {
  const d = v.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  return d.length === 10 ? `+1${d}` : null;
};

const FILING_STATUS: Record<string, string> = { individual: "Individual", joint: "Married filing jointly", business: "Business" };

export function toUser(u: User, c: Case | null, ssnLast4: string | null): FthUser {
  const first = u.name.first?.trim() ?? "";
  const last = u.name.last?.trim() ?? "";
  return {
    firstName: first || "there",
    lastName: last,
    fullName: `${first} ${last}`.trim() || (u.email ?? "Your account"),
    initials: ((first[0] ?? "") + (last[0] ?? "")).toUpperCase() || "•",
    email: u.email ?? "",
    phone: fmtPhone(u.phone),
    phoneMasked: maskPhone(u.phone),
    ssnLast4: ssnLast4 ?? "••••",
    caseId: c ? `FTH-${c.id.slice(-8)}` : "", // display reference; the full id never needs to be shown
    address: c?.taxpayer ? `${c.taxpayer.city}, ${c.taxpayer.state}` : "",
    filingStatus: c ? FILING_STATUS[c.filingType] ?? "" : "",
  };
}

/* ---------------- money / bookings ---------------- */
export function toPurchase(payments: Payment[]): Purchase | null {
  const p = payments.filter((x) => x.status === "succeeded").sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))[0];
  if (!p) return null;
  return { plan: p.plan, amount: p.amount / 100, paidAt: p.createdAt, cardLast4: "", receiptId: p.id };
}

const zoned = (iso: string, opts: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-US", { timeZone: BOOKING_TZ, ...opts }).format(new Date(iso));
/** ISO → YYYY-MM-DD in the booking timezone. */
export const zonedDay = (iso: string) => {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: BOOKING_TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
  return parts; // en-CA formats as YYYY-MM-DD
};
export const zonedTime = (iso: string) => zoned(iso, { hour: "numeric", minute: "2-digit" });

export function toConsult(bookings: Booking[], specialists: Record<string, string>): Consult | null {
  const b = bookings
    .filter((x) => x.status === "booked")
    .sort((a, b) => (a.start < b.start ? 1 : -1))[0];
  if (!b) return null;
  return {
    date: zonedDay(b.start),
    time: `${zonedTime(b.start)} CT`,
    specialist: specialists[b.specialistId] ?? "Your tax specialist",
    method: b.method,
    bookingId: b.id,
    start: b.start,
  };
}

export function toAvailability(a: AvailabilityResponse): Availability {
  const slots = a.specialists.flatMap((sp) => sp.slots.map((start) => ({ start, day: zonedDay(start), label: zonedTime(start), specialistId: sp.id })));
  slots.sort((x, y) => (x.start < y.start ? -1 : 1));
  // one slot per start time (first specialist wins) keeps the picker simple with a single specialist today
  const seen = new Set<string>();
  const uniq = slots.filter((s) => (seen.has(s.start) ? false : (seen.add(s.start), true)));
  return { timezone: a.timezone, days: [...new Set(uniq.map((s) => s.day))].slice(0, 10), slots: uniq };
}

/* ---------------- activity + documents ---------------- */
const STAGE_TEXT: Record<string, string> = {
  received: "Form 8821 signed and verified.",
  sent: "Request sent to the IRS Central Authorization File.",
  transcripts: "IRS transcripts received.",
  ready: "Your report is ready.",
  resign: "The IRS returned your Form 8821. A new signature is needed.",
};

function eventText(e: CaseEvent): string | null {
  const d = e.data ?? {};
  switch (e.type) {
    case "case.created":
      return "Account created and phone verified.";
    case "case.stage_changed":
      return STAGE_TEXT[String(d.to)] ?? null;
    case "case.hold_requested":
      return "Temporary collections hold requested.";
    case "fax.queued":
      return "Form 8821 queued to fax to the IRS.";
    case "fax.delivered":
      return "Form 8821 faxed to the IRS.";
    case "fax.failed":
      return "The fax to the IRS didn't go through. We'll retry.";
    case "booking.created":
      return "Strategy call booked.";
    case "booking.cancelled":
      return "Strategy call cancelled.";
    case "job.completed":
      return "Transcripts pulled from the IRS.";
    case "client.revoke_8821_requested":
      return "You asked us to revoke your Form 8821.";
    default:
      if (e.type.startsWith("payment.") && (d.status === "succeeded" || e.type === "payment.recorded" || e.type === "payment.succeeded"))
        return "Payment received.";
      return null;
  }
}

export function toActivity(events: CaseEvent[]) {
  const out: { at: string; text: string }[] = [];
  for (const e of events) {
    const text = eventText(e);
    if (text && !out.some((o) => o.text === text && o.at.slice(0, 16) === e.at.slice(0, 16))) out.push({ at: e.at, text });
  }
  return out.sort((a, b) => (a.at < b.at ? 1 : -1)).slice(0, 12);
}

const fmtSize = (b: number | null) => (b == null ? "—" : b > 1024 * 1024 ? (b / 1024 / 1024).toFixed(1) + " MB" : Math.max(1, Math.round(b / 1024)) + " KB");
const fmtDocDate = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: BOOKING_TZ });
const DOC: Partial<Record<Document["kind"], { name: string; kind: string }>> = {
  form_8821: { name: "Form 8821 — Tax Information Authorization", kind: "Signed" },
  form_2848: { name: "Form 2848 — Power of Attorney", kind: "Signed" },
  fax_confirmation: { name: "Fax confirmation — IRS CAF Unit", kind: "Receipt" },
  report: { name: "Tax History Report", kind: "Report" },
};

export function toDocuments(docs: Document[]): DocItem[] {
  return docs
    .filter((d) => d.status === "uploaded" && d.kind !== "transcript" && d.kind !== "signature") // raw transcripts + signature images stay staff-side; the report summarises them
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
    .map((d) => ({
      id: d.id,
      name: DOC[d.kind]?.name ?? d.filename,
      kind: DOC[d.kind]?.kind ?? "Uploaded",
      date: fmtDocDate(d.createdAt),
      size: fmtSize(d.size),
      href: `/api/v2/documents/${encodeURIComponent(d.id)}`,
    }));
}

export function snapshot(args: {
  user: User;
  c: Case | null;
  events: CaseEvent[];
  docs: Document[];
  payments: Payment[];
  bookings: Booking[];
  specialists: Record<string, string>;
  ssnLast4: string | null;
}): LiveSnapshot {
  const { user, c, events } = args;
  const signed = events.find((e) => e.type === "case.stage_changed" && e.data?.to === "received");
  return {
    signedIn: true,
    phoneVerified: user.phoneVerified,
    user: toUser(user, c, args.ssnLast4),
    caseId: c?.id ?? null,
    stage: c?.stage ?? "authorize",
    filingType: c?.filingType ?? "individual",
    owedRange: c?.owedRange ?? null,
    hold: c?.hold ?? null,
    purchase: toPurchase(args.payments),
    consult: toConsult(args.bookings, args.specialists),
    reportViewed: events.some((e) => e.type === "client.report_viewed"),
    signedAt: signed?.at ?? null,
    activity: toActivity(events),
    documents: toDocuments(args.docs),
  };
}

export const SIGNED_OUT: LiveSnapshot = {
  signedIn: false,
  phoneVerified: false,
  user: null,
  caseId: null,
  stage: "authorize",
  filingType: "individual",
  owedRange: null,
  hold: null,
  purchase: null,
  consult: null,
  reportViewed: false,
  signedAt: null,
  activity: [],
  documents: [],
};

/* ---------------- report ---------------- */
/**
 * GET /v1/cases/:id/report → ReportView. Resolve gates the detail server-side: an unpaid case gets
 * `detail: null` plus the free summary (per-year filing status, total balance, balance/unfiled years).
 * Locked years carry a placeholder amount only so the UI can tell "has a balance" from "$0.00"; locked
 * figures are always rendered redacted and the real per-year numbers never reach the browser.
 */
export function toReport(raw: ReportResponse, ssnLast4: string | null): ReportView {
  const { summary, detail } = raw;
  const locked = !detail;
  const owing = new Set(summary.balanceYears);
  const years: TaxYear[] = (detail?.years ?? summary.years)
    .slice()
    .sort((a, b) => a.year - b.year)
    .map((y) => {
      const status = y.status;
      if (locked) return { year: y.year, status, label: STATUS_LABEL[status], tax: owing.has(y.year) ? 1 : 0, penalties: 0, interest: 0 };
      const t = y as TaxYearSummary;
      return { year: t.year, status, label: STATUS_LABEL[status], tax: t.tax, penalties: t.penalties, interest: t.interest, assessed: t.assessed, csed: t.csed, note: t.note };
    });
  const balance = summary.totals.balance;
  const unfiled = years.some((y) => y.status === "U" || y.status === "S");
  return {
    status: "ready",
    locked,
    years,
    balance,
    tax: locked ? 0 : summary.totals.tax,
    penalties: locked ? 0 : summary.totals.penalties,
    interest: locked ? 0 : summary.totals.interest,
    asOf: summary.generatedAt.slice(0, 10),
    reviewed: null, // no specialist-review step in Resolve Core yet
    compliance: unfiled ? "Not compliant" : "Compliant",
    // placeholder banding by balance until collection risk is defined by the resolution rules (not built)
    risk: balance >= 25000 ? "Elevated" : balance >= 10000 ? "Moderate" : "Low",
    riskLevel: balance >= 50000 ? 4 : balance >= 25000 ? 3 : balance >= 10000 ? 2 : 1,
    notice: detail?.lastNotice ?? null,
    ssnLast4,
  };
}

/* ---------------- errors ---------------- */
export type ErrorContext = "signup" | "code" | "verify" | "password" | "checkout" | "booking" | "case" | "taxpayer" | "8821" | "general";

export function friendly(e: unknown, ctx: ErrorContext = "general"): { status: number; error: string; code: string } {
  if (!(e instanceof ResolveError)) return { status: 500, error: "Something went wrong on our side. Please try again.", code: "internal" };
  const m = (error: string) => ({ status: e.status, error, code: e.code });
  switch (e.code) {
    case "not_configured":
    case "network":
      return m("We can't reach our servers right now. Please try again in a minute.");
    case "rate_limited":
      return m("Too many attempts. Please wait a few minutes and try again.");
    case "locked":
      return m("Too many attempts, so we've paused this for a few minutes to protect your account.");
    case "unauthorized":
      if (ctx === "verify") return m("That code doesn't match or has expired. Check the latest text from us and try again.");
      if (ctx === "password") return m("That email and password don't match. Try again, or sign in with a code instead.");
      return m("Your session has ended. Please sign in again.");
    case "conflict":
      if (ctx === "signup") return m("An account already uses that email or phone number. Sign in instead.");
      if (ctx === "checkout") return m("You've already paid for this case. There's nothing more to buy.");
      return m("That changed while you were working. Please refresh and try again.");
    case "slot_unavailable":
      return m("That time was just taken. Please pick another.");
    case "provider_not_configured":
      return m(ctx === "checkout" ? "Payments aren't available right now. Please try again later." : "This isn't available yet. Please try again later.");
    case "bad_request":
      if (ctx === "verify") return m("Enter the 6-digit code from the text we sent.");
      if (ctx === "signup") return m("Some details don't look right. Check your email and phone number and try again.");
      if (ctx === "taxpayer" || ctx === "8821") return m("Some of your details don't look right. Check them and try again.");
      return m("Some details don't look right. Please check and try again.");
    case "precondition_failed":
      if (ctx === "8821") return m("We need your details before you can sign. Go back a step and check them.");
      return m("This step isn't available for your case yet.");
    case "not_found":
      return m("We couldn't find that. Please refresh and try again.");
    case "forbidden":
      return m("That isn't allowed for your account.");
    default:
      return m("Something went wrong on our side. Please try again.");
  }
}
