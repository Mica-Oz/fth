/**
 * Client-facing data model shared by both data modes (prototype + live) and by the BFF.
 * No server imports here — this file ships to the browser.
 */
import type { Stage, TaxYear } from "@/app/lib/sample";
import type { Consult, FilingType, Plan, Purchase } from "@/app/lib/proto";

export type { Stage, Consult, FilingType, Plan, Purchase };

export type DataMode = "prototype" | "live";
export const DATA_MODE: DataMode = process.env.NEXT_PUBLIC_DATA_MODE === "live" ? "live" : "prototype";
export const IS_LIVE = DATA_MODE === "live";

/** The signed-in taxpayer as the UI shows them. Same keys as `taxpayer` in sample.ts. */
export interface FthUser {
  firstName: string;
  lastName: string;
  fullName: string;
  initials: string;
  email: string;
  phone: string;
  phoneMasked: string;
  ssnLast4: string;
  caseId: string;
  address: string;
  filingStatus: string;
}

export interface ActivityItem {
  at: string; // ISO
  text: string;
}

export interface DocItem {
  id?: string;
  name: string;
  date: string;
  size: string;
  kind: string; // Signed | Receipt | Report | Transcript | Uploaded
  pending?: boolean;
  href?: string;
}

/** Everything the BFF's GET /api/v2/state returns. */
export interface LiveSnapshot {
  signedIn: boolean;
  phoneVerified: boolean;
  user: FthUser | null;
  caseId: string | null;
  stage: Stage;
  filingType: FilingType;
  owedRange: string | null;
  hold: null | "requested" | "confirmed";
  purchase: Purchase | null;
  consult: Consult | null;
  reportViewed: boolean;
  signedAt: string | null;
  activity: ActivityItem[];
  documents: DocItem[];
}

/** Report as served by GET /api/v2/report. `locked` = the free summary only (detail withheld server-side). */
export interface ReportView {
  status: "pending" | "ready";
  locked: boolean;
  years: TaxYear[];
  balance: number;
  tax: number;
  penalties: number;
  interest: number;
  asOf: string; // YYYY-MM-DD
  reviewed: string | null;
  compliance: string;
  risk: string;
  riskLevel: number;
  notice: { code: string; title: string; date: string } | null;
  ssnLast4: string | null;
}

export interface Slot {
  start: string; // ISO
  day: string; // YYYY-MM-DD in the booking timezone
  label: string; // "9:00 AM"
  specialistId: string;
  /** Prototype only: shown but not bookable. */
  off?: boolean;
}
export interface Availability {
  timezone: string;
  days: string[];
  slots: Slot[];
}

export type Result<T = object> = ({ ok: true } & T) | { ok: false; error: string; code?: string };

export interface SignupInput {
  firstName: string;
  lastName: string;
  email: string;
  phone: string; // (512) 555-0148
  password: string;
}
