import { years as sampleYears, yearBalance, STATUS_LABEL, type TaxYear } from "@/app/lib/sample";

const SHORT: Record<string, string> = { F: "Filed", B: "Owe", S: "IRS filed", U: "Unfiled" };

const short = (n: number) =>
  n === 0 ? "—" : "$" + Math.round(n).toLocaleString("en-US");

/** Signature graphic: ten tax years, colored by filing status. Light surfaces. */
export function YearBand({ years = sampleYears, showAmounts = true, legend = true }: { years?: TaxYear[]; showAmounts?: boolean; legend?: boolean }) {
  return (
    <div>
      <div className="yband" role="table" aria-label="Tax years 2015 to 2024 by filing status">
        {years.map((y) => (
          <div key={y.year} className={`yr ${y.status}`} role="row">
            <div className="st" role="cell">
              <span className="st-long">{STATUS_LABEL[y.status]}</span>
              <span className="st-short" aria-hidden="true">{SHORT[y.status]}</span>
            </div>
            <div className="y" role="rowheader">{y.year}</div>
            {showAmounts && <div className="amt" role="cell">{y.status === "U" ? "No return" : short(yearBalance(y))}</div>}
          </div>
        ))}
      </div>
      {legend && <YearLegend />}
    </div>
  );
}

export function YearLegend() {
  return (
    <div className="yband-legend">
      <span><i className="lg-F" /> Filed, nothing owed</span>
      <span><i className="lg-B" /> Filed, balance due</span>
      <span><i className="lg-S" /> Substitute return (filed by the IRS)</span>
      <span><i className="lg-U" /> Unfiled</span>
    </div>
  );
}

/** Compact version for midnight / glass surfaces. */
export function YearStrip({ years = sampleYears }: { years?: TaxYear[] }) {
  const tag: Record<string, string> = { F: "Filed", B: "Owe", S: "SFR", U: "Unfiled" };
  return (
    <div className="ystrip" aria-label="Tax years by filing status">
      {years.map((y) => (
        <div key={y.year} className={y.status}>
          <span>{String(y.year).slice(2)}</span>
          <em>{tag[y.status]}</em>
        </div>
      ))}
    </div>
  );
}
