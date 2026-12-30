"use client";

import { createContext } from "react";
import type { ProtoState } from "@/app/lib/proto";
import type { Availability, ActivityItem, Consult, DataMode, DocItem, FilingType, FthUser, Plan, Purchase, ReportView, Result, SignupInput, Stage } from "./types";
import type { CardInput } from "./card";

export interface Fth {
  mode: DataMode;
  /** False until stored/remote state has loaded. */
  ready: boolean;

  /* ---- state ---- */
  signedIn: boolean;
  phoneVerified: boolean;
  user: FthUser;
  stage: Stage;
  filingType: FilingType;
  owedRange: string | null;
  purchase: Purchase | null;
  consult: Consult | null;
  hold: null | "requested" | "confirmed";
  reportViewed: boolean;
  /** ISO date the 8821 was signed (live), null in the prototype (pages show sample dates). */
  signedAt: string | null;
  /** Live: real case activity, newest first. Prototype: null → pages use the sample feed. */
  activity: ActivityItem[] | null;
  /** Live: real case documents. Prototype: null → pages use the sample list. */
  documents: DocItem[] | null;

  /* ---- auth ---- */
  signup(input: SignupInput): Promise<Result<{ masked: string }>>;
  /** Passwordless: text/email a sign-in code to a phone number or email. */
  requestCode(destination: string): Promise<Result<{ masked: string }>>;
  resendCode(): Promise<Result>;
  verifyCode(code: string): Promise<Result<{ next: string }>>;
  passwordSignin(email: string, password: string): Promise<Result<{ next: "code" | "/dashboard"; masked?: string }>>;
  signOut(): Promise<void>;
  revokeAll(): Promise<Result>;

  /* ---- case ---- */
  saveSnapshot(patch: { filingType?: FilingType; owedRange?: string | null; state?: string | null }): Promise<Result>;
  /** Taxpayer details (SSN etc.). Live: PUT, encrypted at rest by Resolve Core. Prototype: no-op (draft stays in sessionStorage). */
  saveTaxpayer(filing: FilingType, details: Record<string, string>): Promise<Result>;
  submit8821(input: { filing: FilingType; owedRange: string | null; signature: string; typedName: string }): Promise<Result>;
  revoke8821(): Promise<Result>;
  markReportViewed(): void;
  loadReport(): Promise<Result<{ report: ReportView | null }>>;
  /** Live: stores a file (e.g. an IRS notice) on the case. Prototype: not used (page keeps a local list). */
  uploadDocument(file: File): Promise<Result>;

  /* ---- paid plans + strategy call ---- */
  /**
   * Live: charges the card through the in-page form (the card number goes from the browser straight
   * to the payment partner); without card details, or if the partner has no in-page form, it
   * redirects to the hosted payment page (resolves only on error). Prototype: records the purchase.
   */
  startCheckout(plan: Plan, card?: { last4: string; details?: CardInput }): Promise<Result>;
  availability(): Promise<Result<{ availability: Availability }>>;
  book(input: { start: string; specialistId: string; method: "phone"; day: string; label: string }): Promise<Result>;
  cancelBooking(): Promise<Result>;

  refresh(): Promise<void>;
  /** Prototype-only preview hooks (?stage=, ?demo=, DemoControls). Null in live mode. */
  demo: { set(patch: Partial<ProtoState>): void; reset(): void } | null;
}

export const FthContext = createContext<Fth | null>(null);

