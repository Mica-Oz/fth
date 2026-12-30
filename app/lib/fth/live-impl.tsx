"use client";

/** Live implementation of useFth(): everything goes through the BFF at /api/v2 (never Resolve Core directly). */
import { useCallback, useEffect, useMemo, useState } from "react";
import { cardToken, type CardConfig } from "./card";
import { FthContext, type Fth } from "./context";
import type { Availability, FthUser, LiveSnapshot, ReportView, Result } from "./types";

const API = "/api/v2";

const EMPTY_USER: FthUser = {
  firstName: "",
  lastName: "",
  fullName: "",
  initials: "",
  email: "",
  phone: "",
  phoneMasked: "(•••) •••-••••",
  ssnLast4: "••••",
  caseId: "",
  address: "",
  filingStatus: "",
};

const SIGNED_OUT: LiveSnapshot = {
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

async function api<T extends object = object>(method: "GET" | "POST" | "PUT", path: string, body?: unknown): Promise<Result<T>> {
  try {
    const res = await fetch(`${API}/${path}`, {
      method,
      credentials: "same-origin",
      cache: "no-store",
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const data = (await res.json().catch(() => null)) as (Result<T> & object) | null;
    if (!data) return { ok: false, error: "Something went wrong on our side. Please try again.", code: "internal" };
    if (!res.ok || ("ok" in data && data.ok === false)) {
      const d = data as { error?: string; code?: string };
      return { ok: false, error: d.error ?? "Something went wrong on our side. Please try again.", code: d.code };
    }
    return { ok: true, ...(data as T) } as Result<T>;
  } catch {
    return { ok: false, error: "You seem to be offline. Check your connection and try again.", code: "network" };
  }
}

const newKey = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `k${Date.now()}${Math.random().toString(36).slice(2)}`);

export function LiveFth({ children }: { children: React.ReactNode }) {
  const [snap, setSnap] = useState<LiveSnapshot>(SIGNED_OUT);
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    const r = await api<LiveSnapshot>("GET", "state");
    if (r.ok) {
      const { ok: _ok, ...s } = r;
      void _ok;
      setSnap({ ...SIGNED_OUT, ...(s as LiveSnapshot) });
    }
    setReady(true);
  }, []);

  useEffect(() => {
    void refresh();
    // pick up stage changes (fax delivered, transcripts in) when the user comes back to the tab
    const onFocus = () => document.visibilityState === "visible" && void refresh();
    document.addEventListener("visibilitychange", onFocus);
    return () => document.removeEventListener("visibilitychange", onFocus);
  }, [refresh]);

  /** Mutation, then re-read state so every page sees the server's truth. */
  const mutate = useCallback(
    async <T extends object>(method: "POST" | "PUT", path: string, body?: unknown): Promise<Result<T>> => {
      const r = await api<T>(method, path, body);
      if (r.ok || r.code === "unauthorized") await refresh();
      return r;
    },
    [refresh],
  );

  const value = useMemo<Fth>(
    () => ({
      mode: "live",
      ready,
      signedIn: snap.signedIn,
      phoneVerified: snap.phoneVerified,
      user: snap.user ?? EMPTY_USER,
      stage: snap.stage,
      filingType: snap.filingType,
      owedRange: snap.owedRange,
      purchase: snap.purchase,
      consult: snap.consult,
      hold: snap.hold,
      reportViewed: snap.reportViewed,
      signedAt: snap.signedAt,
      activity: snap.activity,
      documents: snap.documents,

      signup: (input) => api<{ masked: string }>("POST", "auth/signup", input),
      requestCode: (destination) => api<{ masked: string }>("POST", "auth/code", { destination }),
      resendCode: () => api("POST", "auth/resend", {}),
      verifyCode: (code) => mutate<{ next: string }>("POST", "auth/verify", { code }),
      passwordSignin: async (email, password) => {
        const r = await api<{ next: "code" | "/dashboard"; masked?: string }>("POST", "auth/password", { email, password });
        if (r.ok && r.next !== "code") await refresh();
        return r;
      },
      signOut: async () => {
        await api("POST", "auth/signout", {});
        setSnap(SIGNED_OUT);
      },
      revokeAll: async () => {
        const r = await api("POST", "auth/revoke-all", {});
        if (r.ok) setSnap(SIGNED_OUT);
        return r;
      },

      saveSnapshot: (patch) => mutate("POST", "case", patch),
      saveTaxpayer: (filing, details) => mutate("PUT", "case/taxpayer", { filing, ...details }),
      submit8821: async ({ filing, owedRange, signature, typedName }) => {
        const pre = await api("POST", "case", { filingType: filing, owedRange: owedRange || null });
        if (!pre.ok) return pre;
        return mutate("POST", "case/8821", { signature, typedName, consent: true });
      },
      revoke8821: () => mutate("POST", "case/revoke-8821", {}),
      markReportViewed: () => {
        if (snap.reportViewed) return;
        setSnap((s) => ({ ...s, reportViewed: true }));
        void api("POST", "case/report-viewed", {});
      },
      loadReport: () => api<{ report: ReportView | null }>("GET", "report"),
      uploadDocument: async (file) => {
        const form = new FormData();
        form.append("file", file);
        try {
          const res = await fetch(`${API}/documents`, { method: "POST", body: form, credentials: "same-origin" });
          const data = (await res.json().catch(() => null)) as { ok?: boolean; error?: string; code?: string } | null;
          if (!res.ok || !data?.ok) return { ok: false, error: data?.error ?? "That file didn't upload. Please try again.", code: data?.code };
          await refresh();
          return { ok: true };
        } catch {
          return { ok: false, error: "You seem to be offline. Check your connection and try again.", code: "network" };
        }
      },

      startCheckout: async (plan, card) => {
        if (card?.details) {
          const cfg = await api<{ card: CardConfig | null }>("GET", "pay/card-config");
          if (!cfg.ok) return cfg;
          if (cfg.card) {
            const tok = await cardToken(cfg.card, card.details);
            if (!tok.ok) return { ok: false, error: tok.error, code: "card" };
            const [firstName, ...rest] = card.details.name.trim().split(/\s+/);
            const paid = await api("POST", "pay/card", { plan, token: { descriptor: tok.descriptor, value: tok.value }, firstName, lastName: rest.join(" ") || firstName, zip: card.details.zip });
            if (!paid.ok && paid.code !== "conflict") return paid;
            await refresh(); // the purchase is recorded: show it
            return { ok: true };
          }
        }
        const r = await api<{ redirectUrl: string }>("POST", "checkout", { plan });
        if (!r.ok) return r;
        window.location.assign(r.redirectUrl);
        return new Promise<Result>(() => {}); // navigating away
      },
      availability: () => api<{ availability: Availability }>("GET", "availability"),
      book: ({ start, specialistId, method }) =>
        mutate("POST", "bookings", { start, specialistId, method, idempotencyKey: newKey(), replaces: snap.consult?.bookingId }),
      cancelBooking: async () => {
        const id = snap.consult?.bookingId;
        if (!id) return { ok: true };
        return mutate("POST", "bookings/cancel", { bookingId: id });
      },

      refresh,
      demo: null,
    }),
    [ready, snap, mutate, refresh],
  );

  return <FthContext.Provider value={value}>{children}</FthContext.Provider>;
}
