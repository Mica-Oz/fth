/**
 * Derived report figures. Everything is computed from a list of tax years so the
 * table, totals row and summary header always agree to the cent.
 *
 * `SAMPLE_REPORT` is the made-up Dana Whitfield case (prototype + /sample-report);
 * `fromView()` builds the same model from a live report served by the BFF.
 */
import { years as sampleYears, yearBalance, totals, taxpayer as sampleTaxpayer, type TaxYear } from "@/app/lib/sample";
import type { ReportView } from "@/app/lib/fth/types";

const cents = (n: number) => Math.round(n * 100) / 100;
const sum = (list: TaxYear[], pick: (y: TaxYear) => number) => cents(list.reduce((a, y) => a + Math.round(pick(y) * 100), 0) / 100);

export interface ReportFigures {
  tax: number;
  penalties: number;
  interest: number;
  balance: number;
  earliestCsed: string | undefined;
  earliestCsedYear: number | undefined;
  asOf: string;
  reviewed: string | null;
  risk: string;
  riskLevel: number; // of 5
  compliance: string;
  dailyInterest: number | null;
  notice: { code: string; title: string; date: string } | null;
}

export interface ReportModel {
  /** The made-up sample case (sample copy and options may be shown). */
  sample: boolean;
  /** Free summary only: per-year figures were withheld server-side. */
  locked: boolean;
  years: TaxYear[];
  owedYears: TaxYear[];
  unfiledYears: TaxYear[];
  filedByYou: TaxYear[];
  report: ReportFigures;
  taxpayer: { fullName: string; ssnLast4: string };
  pct: (part: number) => number;
}

export function buildReport(
  years: TaxYear[],
  meta: Omit<ReportFigures, "tax" | "penalties" | "interest" | "balance" | "earliestCsed" | "earliestCsedYear"> & { balance?: number },
  extra: { sample: boolean; locked: boolean; taxpayer: { fullName: string; ssnLast4: string } },
): ReportModel {
  const owedYears = years.filter((y) => yearBalance(y) > 0);
  const byCsed = owedYears.filter((y) => y.csed).sort((a, b) => (a.csed! < b.csed! ? -1 : 1));
  const report: ReportFigures = {
    ...meta,
    tax: sum(years, (y) => y.tax),
    penalties: sum(years, (y) => y.penalties),
    interest: sum(years, (y) => y.interest),
    balance: extra.locked && meta.balance !== undefined ? meta.balance : sum(years, yearBalance),
    earliestCsed: byCsed[0]?.csed,
    earliestCsedYear: byCsed[0]?.year,
  };
  return {
    ...extra,
    years,
    owedYears,
    unfiledYears: years.filter((y) => y.status === "U"),
    filedByYou: years.filter((y) => y.status === "F" || y.status === "B"),
    report,
    pct: (part: number) => (report.balance ? Math.round((part / report.balance) * 1000) / 10 : 0),
  };
}

export const SAMPLE_REPORT = buildReport(
  sampleYears,
  {
    asOf: "2026-12-09",
    reviewed: "2026-12-10",
    risk: totals.risk,
    riskLevel: 3,
    compliance: totals.compliance,
    dailyInterest: totals.dailyInterest,
    notice: totals.lastNotice,
  },
  { sample: true, locked: false, taxpayer: { fullName: sampleTaxpayer.fullName, ssnLast4: sampleTaxpayer.ssnLast4 } },
);

/** Live report (from GET /api/v2/report) → the same model the components render. */
export function fromView(v: ReportView, who: { fullName: string; ssnLast4: string }): ReportModel {
  return buildReport(
    v.years,
    {
      balance: v.balance,
      asOf: v.asOf,
      reviewed: v.reviewed,
      risk: v.risk,
      riskLevel: v.riskLevel,
      compliance: v.compliance,
      dailyInterest: null,
      notice: v.notice,
    },
    { sample: false, locked: v.locked, taxpayer: { fullName: who.fullName, ssnLast4: v.ssnLast4 ?? who.ssnLast4 } },
  );
}

/* Back-compat: the sample figures as plain exports. */
export const { owedYears, unfiledYears, filedByYou, report } = SAMPLE_REPORT;
export const pct = SAMPLE_REPORT.pct;

/** Colors used for the tax / penalties / interest split, light and dark. */
export const SPLIT = {
  tax: "#2152FF",
  penalties: "#59C8EA",
  interest: "#B9C9FF",
};

export const yearsLabel = (ys: TaxYear[]) => {
  const n = ys.map((y) => y.year);
  if (n.length <= 1) return n.join("");
  return n.slice(0, -1).join(", ") + " and " + n[n.length - 1];
};
