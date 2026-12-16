"use client";

import { useEffect, useState } from "react";
import { useFth } from "@/app/lib/fth";
import { fromView, SAMPLE_REPORT, type ReportModel } from "./reportData";

/**
 * The report to render. Prototype: the sample case. Live: GET /api/v2/report, where Resolve Core
 * withholds the per-year detail unless the case is paid (`model.locked`).
 */
export function useReport(enabled = true): { model: ReportModel | null; loading: boolean; error: string } {
  const fth = useFth();
  const live = fth.mode === "live";
  const [model, setModel] = useState<ReportModel | null>(live ? null : SAMPLE_REPORT);
  const [loading, setLoading] = useState(live);
  const [error, setError] = useState("");
  const { fullName, ssnLast4 } = fth.user;
  const paid = !!fth.purchase;

  useEffect(() => {
    if (!live || !enabled || !fth.ready) return;
    let on = true;
    setLoading(true);
    void fth.loadReport().then((r) => {
      if (!on) return;
      setLoading(false);
      if (!r.ok) return setError(r.error);
      setModel(r.report ? fromView(r.report, { fullName, ssnLast4 }) : null);
    });
    return () => {
      on = false;
    };
    // re-fetch when payment state or stage changes (detail unlocks server-side)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [live, enabled, fth.ready, fth.stage, paid, fullName, ssnLast4]);

  return { model, loading, error };
}
