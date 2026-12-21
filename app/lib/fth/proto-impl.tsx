"use client";

/** Prototype implementation of useFth(): the localStorage store, no network. Behaviour matches the pre-wiring demo. */
import { useCallback, useMemo } from "react";
import { useProto, type FilingType } from "@/app/lib/proto";
import { OFFER, specialist, taxpayer } from "@/app/lib/sample";
import { FthContext, type Fth } from "./context";
import type { Availability, Result } from "./types";

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
const ok = <T extends object>(x?: T) => ({ ok: true as const, ...(x ?? ({} as T)) });

/* ---------- prototype schedule (stand-in for Resolve's availability) ---------- */
const SLOTS = ["9:00 AM", "9:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "1:00 PM", "1:30 PM", "2:00 PM", "2:30 PM", "3:00 PM", "3:30 PM"];
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/** Weekdays within the next 7 days: strategy calls can be booked at most a week out. */
function businessDays(horizon = 7) {
  const out: string[] = [];
  const d = new Date();
  for (let i = 0; i < horizon; i++) {
    d.setDate(d.getDate() + 1);
    if (d.getDay() !== 0 && d.getDay() !== 6) out.push(iso(d));
  }
  return out;
}
/** Deterministic "already booked" slots per day so the grid looks real but stable. */
function taken(day: string, slot: string) {
  let h = 0;
  for (const c of day + slot) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 3 === 0;
}
export function protoAvailability(): Availability {
  const days = businessDays();
  return {
    timezone: "America/Chicago",
    days,
    slots: days.flatMap((day) => SLOTS.map((label) => ({ start: `${day} ${label}`, day, label, specialistId: "james-grant", off: taken(day, label) }))),
  };
}

const receiptId = () => `FTH-R-${Math.floor(10000 + Math.random() * 90000)}`;

export function ProtoFth({ children }: { children: React.ReactNode }) {
  const p = useProto();
  const { set, reset } = p;

  const verifyCode = useCallback(
    async (code: string): Promise<Result<{ next: string }>> => {
      await wait(550);
      // Prototype: any 6 digits pass, except 000000 which demos the error state.
      if (code === "000000") return { ok: false, error: "That code doesn't match. Check the latest text from us and try again — you have 4 attempts left." };
      set({ signedIn: true, phoneVerified: true });
      return ok({ next: "/dashboard" });
    },
    [set],
  );

  const value = useMemo<Fth>(
    () => ({
      mode: "prototype",
      ready: p.ready,
      signedIn: p.signedIn,
      phoneVerified: p.phoneVerified,
      user: taxpayer,
      stage: p.stage,
      filingType: p.filingType,
      owedRange: p.owedRange,
      purchase: p.purchase,
      consult: p.consult,
      hold: p.hold,
      reportViewed: p.reportViewed,
      signedAt: null,
      activity: null,
      documents: null,

      async signup() {
        set({ signedIn: true, phoneVerified: false });
        await wait(350);
        return ok({ masked: taxpayer.phoneMasked });
      },
      async requestCode() {
        await wait(400);
        return ok({ masked: taxpayer.phoneMasked });
      },
      async resendCode() {
        return ok();
      },
      verifyCode,
      async passwordSignin() {
        await wait(400);
        return ok({ next: "code" as const });
      },
      async signOut() {
        reset();
      },
      async revokeAll() {
        reset();
        return ok();
      },

      async saveSnapshot(patch) {
        const next: Partial<typeof p> = {};
        if (patch.filingType) next.filingType = patch.filingType;
        if (patch.owedRange !== undefined) next.owedRange = patch.owedRange;
        if (Object.keys(next).length) set(next);
        return ok();
      },
      async saveTaxpayer() {
        return ok();
      },
      async submit8821({ filing, owedRange }: { filing: FilingType; owedRange: string | null }) {
        await wait(900);
        set({ stage: "received", filingType: filing, signedIn: true, owedRange: owedRange || null });
        return ok();
      },
      async revoke8821() {
        return ok();
      },
      markReportViewed() {
        if (!p.reportViewed) set({ reportViewed: true });
      },
      async uploadDocument() {
        return ok();
      },
      async loadReport() {
        return ok({ report: null });
      },

      async startCheckout(plan, card) {
        await wait(1400);
        set({
          purchase: { plan, amount: OFFER[plan].price, paidAt: new Date().toISOString(), cardLast4: card?.last4 ?? "4242", receiptId: receiptId() },
          ...(plan === "expedite" ? { hold: "requested" as const } : {}),
        });
        return ok();
      },
      async availability() {
        return ok({ availability: protoAvailability() });
      },
      async book({ day, label, method }) {
        set({ consult: { date: day, time: `${label} CT`, specialist: specialist.name, method } });
        return ok();
      },
      async cancelBooking() {
        set({ consult: null });
        return ok();
      },

      async refresh() {},
      demo: { set, reset },
    }),
    [p, set, reset, verifyCode],
  );

  return <FthContext.Provider value={value}>{children}</FthContext.Provider>;
}
