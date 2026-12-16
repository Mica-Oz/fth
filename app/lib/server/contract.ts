/**
 * Mirror of the parts of Resolve Core's `@resolve/contract` that the FTH BFF uses.
 *
 * Source of truth: /Users/mica_oz/Documents/resolve-core/packages/contract/src/index.ts (zod 4).
 * This app is on zod 3 and doesn't link the resolve-core workspace, so the request schemas the BFF
 * sends are copied here (same names, same rules) and the response shapes are plain TS types.
 * When the contract changes, update this file to match; the API re-validates every body anyway.
 */
import { z } from "zod";

/* ---------------- primitives ---------------- */
export const Id = z.string().regex(/^[A-Za-z0-9_-]{4,64}$/, "invalid id");
export const Email = z.string().trim().toLowerCase().email().max(254);
export const Phone = z.string().regex(/^\+[1-9]\d{7,14}$/, "phone must be E.164");
export const UsState = z.string().regex(/^[A-Z]{2}$/);
export const IsoDateTime = z.string().datetime({ offset: true });

export const Stage = z.enum(["authorize", "received", "sent", "transcripts", "ready", "resign"]);
export type Stage = z.infer<typeof Stage>;
export const FilingType = z.enum(["individual", "joint", "business"]);
export type FilingType = z.infer<typeof FilingType>;
export const OwedRange = z.enum(["lt10", "10-25", "25-50", "50-100", "100+", "unsure"]);
export type OwedRange = z.infer<typeof OwedRange>;
export const Plan = z.enum(["expedite", "unlock"]);
export type Plan = z.infer<typeof Plan>;

export const ErrorCode = z.enum([
  "bad_request",
  "unauthorized",
  "forbidden",
  "not_found",
  "conflict",
  "rate_limited",
  "locked",
  "idempotency_mismatch",
  "slot_unavailable",
  "precondition_failed",
  "provider_not_configured",
  "invalid_signature",
  "internal",
]);
export type ErrorCode = z.infer<typeof ErrorCode>;

/* ---------------- identity requests ---------------- */
const Password = z.string().min(10).max(200);
export const CodePurpose = z.enum(["signin", "verify", "reset"]);
export const CodeChannel = z.enum(["sms", "email"]);
export type CodeChannel = z.infer<typeof CodeChannel>;

export const SignupRequest = z.object({
  email: Email,
  phone: Phone.optional(),
  name: z.object({ first: z.string().max(100).optional(), last: z.string().max(100).optional() }).default({}),
  password: Password.optional(),
});
export const RequestCodeRequest = z.object({
  purpose: CodePurpose,
  channel: CodeChannel,
  destination: z.string().min(3).max(254),
});
export const VerifyCodeRequest = z
  .object({
    purpose: CodePurpose,
    code: z.string().regex(/^\d{6}$/),
    channel: CodeChannel.optional(),
    destination: z.string().min(3).max(254).optional(),
    challenge: z.string().max(200).optional(),
  })
  .refine((v) => !!v.challenge || (!!v.channel && !!v.destination), { message: "challenge or channel+destination required" });
export const PasswordSigninRequest = z.object({ email: Email, password: z.string().min(1).max(200) });

/* ---------------- case requests ---------------- */
export const CreateCaseRequest = z.object({
  brand: z.string(),
  filingType: FilingType.default("individual"),
  owedRange: OwedRange.optional(),
  state: UsState.optional(),
});
export const UpdateCaseRequest = z
  .object({ owedRange: OwedRange.nullable(), filingType: FilingType, state: UsState.nullable() })
  .partial()
  .refine((v) => Object.keys(v).length > 0, { message: "nothing to update" });
export const AppendEventRequest = z.object({
  type: z.string().regex(/^[a-z]+(\.[a-z0-9_]+)+$/).max(64),
  data: z.record(z.string(), z.unknown()).default({}),
});
export const CheckoutRequest = z.object({
  caseId: Id,
  plan: Plan,
  successUrl: z.string().url().max(2000),
  cancelUrl: z.string().url().max(2000),
});
export const CreateBookingRequest = z.object({
  specialistId: Id,
  start: IsoDateTime,
  method: z.enum(["phone", "video"]).default("phone"),
  idempotencyKey: z.string().regex(/^[A-Za-z0-9_-]{8,100}$/),
});
export const CancelBookingRequest = z.object({ reason: z.string().max(500).optional() });

/* ---------------- taxpayer PII (encrypted at rest by Resolve) ---------------- */
const Digits9 = z
  .string()
  .transform((v) => v.replace(/[\s-]/g, ""))
  .pipe(z.string().regex(/^\d{9}$/, "must be 9 digits"));
const PersonName = z.object({
  first: z.string().trim().min(1).max(60),
  middle: z.string().trim().max(60).optional(),
  last: z.string().trim().min(1).max(60),
});
export const PostalAddress = z.object({
  line1: z.string().trim().min(1).max(120),
  line2: z.string().trim().max(120).optional(),
  city: z.string().trim().min(1).max(80),
  state: z.string().regex(/^[A-Z]{2}$/),
  zip: z.string().regex(/^\d{5}(-\d{4})?$/),
});
export const EntityType = z.enum(["sole_prop", "partnership", "c_corp", "s_corp", "llc", "nonprofit", "other"]);
export type EntityTypeT = z.infer<typeof EntityType>;
export const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const PutTaxpayerRequest = z
  .object({
    legalName: PersonName,
    ssn: Digits9.optional(),
    dob: IsoDate.optional(),
    address: PostalAddress,
    phone: Phone.optional(),
    spouse: z.object({ legalName: PersonName, ssn: Digits9, dob: IsoDate.optional() }).optional(),
    business: z
      .object({ name: z.string().trim().min(1).max(120), ein: Digits9, entityType: EntityType, signerTitle: z.string().trim().max(60).optional() })
      .optional(),
  })
  .refine((t) => !!t.ssn || !!t.business, { message: "ssn (individual/joint) or business.ein is required" });

export const Form8821Request = z.object({
  /** PNG of the drawn signature, base64 (optionally a data: URL). Max ~500 KB. */
  signaturePng: z.string().min(100).max(700_000),
  typedName: z.string().trim().min(2).max(120),
  signer: z.enum(["taxpayer", "spouse"]).default("taxpayer"),
  consent: z.object({ accepted: z.literal(true), textVersion: z.string().min(1).max(60) }),
});

/* ---------------- response shapes (TS only) ---------------- */
export interface User {
  id: string;
  email: string | null;
  emailVerified: boolean;
  phone: string | null;
  phoneVerified: boolean;
  name: { first?: string; last?: string };
  hasPassword: boolean;
  caseIds: string[];
  createdAt: string;
}
export interface Session {
  id: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
  absoluteExpiresAt: string;
}
export interface SessionResponse {
  token: string;
  session: Session;
  user: User;
}
export interface Case {
  id: string;
  brand: string;
  userId: string | null;
  stage: Stage;
  filingType: FilingType;
  owedRange: OwedRange | null;
  state: string | null;
  hold: "requested" | "confirmed" | null;
  taxpayer?: TaxpayerMasked | null;
  createdAt: string;
  updatedAt: string;
}
export interface TaxpayerMasked {
  firstName: string;
  lastName: string;
  ssnLast4: string | null;
  hasDob: boolean;
  city: string;
  state: string;
  spouse: { firstName: string; lastName: string; ssnLast4: string } | null;
  business: { name: string; einLast4: string; entityType: string } | null;
  updatedAt: string;
}
export interface CaseEvent {
  id: string;
  type: string;
  caseId: string | null;
  data: Record<string, unknown>;
  at: string;
}
export type DocumentKind = "form_8821" | "form_2848" | "signature" | "transcript" | "report" | "fax_confirmation" | "id" | "other";
export interface Document {
  id: string;
  caseId: string;
  kind: DocumentKind;
  filename: string;
  contentType: string;
  status: "pending" | "uploaded";
  size: number | null;
  createdAt: string;
}
export interface PresignedUrl {
  url: string;
  method: "PUT" | "GET";
  headers: Record<string, string>;
  expiresAt: string;
}
export interface Payment {
  id: string;
  caseId: string;
  amount: number;
  currency: string;
  plan: Plan;
  status: "succeeded" | "failed" | "refunded";
  createdAt: string;
}
export interface CheckoutResponse {
  checkout: { id: string; plan: Plan; amount: number; status: string };
  redirectUrl: string | null;
  clientSecret: string | null;
}
export interface Booking {
  id: string;
  caseId: string;
  specialistId: string;
  start: string;
  end: string;
  method: "phone" | "video";
  status: "booked" | "cancelled";
}
export interface AvailabilityResponse {
  timezone: string;
  slotMinutes: number;
  specialists: { id: string; name: string; title: string | null; slots: string[] }[];
}
export type YearStatus = "F" | "B" | "S" | "U";
export interface TaxYearSummary {
  year: number;
  status: YearStatus;
  tax: number;
  penalties: number;
  interest: number;
  assessed?: string;
  csed?: string;
  note?: string;
}
export interface TranscriptSummary {
  source: string;
  generatedAt: string;
  years: TaxYearSummary[];
  notices: { code: string; title: string; date: string }[];
  totals?: { tax: number; penalties: number; interest: number; balance: number };
}
export interface Page<T> {
  items: T[];
  cursor: string | null;
}

export interface ReportResponse {
  caseId: string;
  jobId: string;
  paid: boolean;
  summary: {
    generatedAt: string;
    years: { year: number; status: YearStatus }[];
    totals: { tax: number; penalties: number; interest: number; balance: number };
    balanceYears: number[];
    unfiledYears: number[];
    noticeCount: number;
  };
  /** null unless the case has a succeeded payment. */
  detail: {
    years: TaxYearSummary[];
    notices: { code: string; title: string; date: string }[];
    earliestCsed: string | null;
    lastNotice: { code: string; title: string; date: string } | null;
  } | null;
}
