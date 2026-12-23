"use client";

/**
 * Prototype state (NEXT_PUBLIC_DATA_MODE=prototype, the default). Pages don't use
 * this directly — they use useFth() (app/lib/fth), whose prototype implementation
 * wraps this store. Persisted to localStorage so the click-through survives
 * reloads; every read/write is guarded.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Stage } from "./sample";

export type FilingType = "individual" | "joint" | "business";

export type Plan = "expedite" | "unlock";

export interface Purchase {
  plan: Plan; // expedite = bought before transcripts; unlock = bought after the report was ready
  amount: number;
  paidAt: string; // ISO
  cardLast4: string;
  receiptId: string;
}

export interface Consult {
  date: string; // ISO date
  time: string; // display, e.g. "11:00 AM CT"
  specialist: string;
  method?: "phone";
  /** Live mode only: the Resolve Core booking id and ISO start. */
  bookingId?: string;
  start?: string;
}

export interface ProtoState {
  signedIn: boolean;
  phoneVerified: boolean;
  stage: Stage;
  filingType: FilingType;
  reportViewed: boolean;
  /** Estimated amount owed range chosen in the /start financial snapshot (see app/(auth)/start/model.ts). */
  owedRange: string | null;
  /** The paid product bought ($89 expedite or $89 unlock). Null until purchased. Paying unlocks the full report + strategy call. */
  purchase: Purchase | null;
  /** Strategy call booked after purchase. */
  consult: Consult | null;
  /** Temporary collections hold request — only after an "expedite" purchase. */
  hold: null | "requested" | "confirmed";
}

const DEFAULT: ProtoState = {
  signedIn: false,
  phoneVerified: false,
  stage: "authorize",
  filingType: "individual",
  reportViewed: false,
  owedRange: null,
  purchase: null,
  consult: null,
  hold: null,
};

const KEY = "fth-proto-v1";

interface Ctx extends ProtoState {
  set: (patch: Partial<ProtoState>) => void;
  reset: () => void;
  ready: boolean;
}

const ProtoContext = createContext<Ctx | null>(null);

export function ProtoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ProtoState>(DEFAULT);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (raw) setState({ ...DEFAULT, ...JSON.parse(raw) });
    } catch {
      /* storage unavailable — run in memory */
    }
    setReady(true);
  }, []);

  const set = useCallback((patch: Partial<ProtoState>) => {
    setState((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  const reset = useCallback(() => {
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
    setState(DEFAULT);
  }, []);

  const value = useMemo(() => ({ ...state, set, reset, ready }), [state, set, reset, ready]);
  return <ProtoContext.Provider value={value}>{children}</ProtoContext.Provider>;
}

export function useProto() {
  const ctx = useContext(ProtoContext);
  if (!ctx) throw new Error("useProto must be used inside <ProtoProvider>");
  return ctx;
}
