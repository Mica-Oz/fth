/**
 * Tax History Report building blocks. Shared by /dashboard/report (the
 * client's own report) and /sample-report (public marketing page).
 * No hooks here, so these render on the server or the client.
 */
import Link from "next/link";
import Icon from "@/app/ui/Icon";
import Money from "@/app/ui/Money";
import { YearBand, YearStrip } from "@/app/ui/YearBand";
import {
  yearBalance,
  STATUS_CHIP,
  STATUS_LABEL,
  specialist,
  resolutionOptions,
  usd,
  fmtDate,
} from "@/app/lib/sample";
import { SAMPLE_REPORT, SPLIT, yearsLabel, type ReportModel } from "./reportData";
import { UnlockPanel } from "./Paid";
import r from "./report.module.css";

const dash = <span className={r.dash}>—</span>;
const money = (n: number) => (n === 0 ? dash : usd(n));

/**
 * Placeholder for a locked figure. Renders fake text (never the real value)
 * so nothing locked is readable in the DOM.
 */
function Redact({ text = "$0,000.00", dark = false }: { text?: string; dark?: boolean }) {
  return (
    <span className={`${r.redact} ${dark ? r.redactD : ""}`}>
      <span aria-hidden="true">{text}</span>
      <span className="sr-only">Locked</span>
    </span>
  );
}

/** "Free" / "Full report" label used on the public sample. */
export function Tier({ full, dark = false }: { full: boolean; dark?: boolean }) {
  return full ? (
    <span className={`chip ${dark ? "chip-blue-d" : "chip-blue"}`}>
      <Icon name="lock" /> Full report, $89
    </span>
  ) : (
    <span className={`chip ${dark ? "chip-sky-d" : "chip-mint"}`}>
      <Icon name="check" /> In the free report
    </span>
  );
}

/* ───────── dark summary header ───────── */
export function ReportHeader({
  actions,
  sample = false,
  locked = false,
  tier = false,
  data = SAMPLE_REPORT,
}: {
  data?: ReportModel;
  actions?: React.ReactNode;
  sample?: boolean;
  /** Free (unpaid) view: total, compliance and filing record only. */
  locked?: boolean;
  /** Label free vs paid sections (public sample). */
  tier?: boolean;
}) {
  const { years, report, pct, taxpayer } = data;
  const split = [
    { k: "Assessed tax", v: report.tax, c: SPLIT.tax },
    { k: "Penalties", v: report.penalties, c: SPLIT.penalties },
    { k: "Interest", v: report.interest, c: SPLIT.interest },
  ];
  return (
    <section className={`on-dark ${r.hero}`} aria-label="Report summary">
      <div className={r.heroTop}>
        <div>
          <p className={r.kicker}>
            Tax history report, 2015–2024{sample ? " · Sample" : ""}
            {locked ? " · Free summary" : ""}
          </p>
          <h2 className={r.who}>
            {taxpayer.fullName} <span>SSN ending {taxpayer.ssnLast4}</span>
          </h2>
        </div>
        <div className={r.heroActs}>
          {report.reviewed && (
            <span className="chip chip-sky-d">
              <Icon name="shieldCheck" /> Reviewed by an enrolled agent, {fmtDate(report.reviewed, "short")}
            </span>
          )}
          {actions}
        </div>
      </div>

      <div className={r.heroGrid}>
        <div className={r.cell}>
          <p className={r.lblD}>Total balance owed</p>
          <Money value={report.balance} className={r.big} />
          {locked ? (
            <div className={`stackbar ${r.barLocked}`} style={{ marginTop: 22, height: 8 }} aria-hidden="true">
              <i style={{ flex: 1 }} />
            </div>
          ) : (
            <div className="stackbar" style={{ marginTop: 22, height: 8 }} aria-hidden="true">
              {split.map((x) => (
                <i key={x.k} style={{ flex: pct(x.v), background: x.c }} />
              ))}
            </div>
          )}
          <p className={r.asof}>
            As of <span className="mono">{fmtDate(report.asOf, "short")}</span>.
            {report.dailyInterest != null && (
              <>
                {" "}
                Interest adds about <span className="mono">{usd(report.dailyInterest)}</span> a day.
              </>
            )}
          </p>
        </div>

        <div className={r.cell}>
          <p className={r.lblD}>
            Breakdown
            {locked && (
              <span className={r.lockTag}>
                <Icon name="lock" size={12} /> Full report
              </span>
            )}
            {tier && <span className={r.tierInline}><Tier full dark /></span>}
          </p>
          <dl className={r.rows}>
            {split.map((x) => (
              <div key={x.k}>
                <dt>
                  <i style={{ background: locked ? "rgba(255,255,255,0.18)" : x.c }} />
                  {x.k}
                  {!locked && <small>{pct(x.v)}%</small>}
                </dt>
                <dd>{locked ? <Redact dark /> : usd(x.v)}</dd>
              </div>
            ))}
            <div className={r.rowTot}>
              <dt>Total</dt>
              <dd>{usd(report.balance)}</dd>
            </div>
          </dl>
        </div>

        <div className={r.cell}>
          <p className={r.lblD}>Collection risk</p>
          <div className={r.risk}>
            <span>{report.risk}</span>
            <span className="chip chip-amber-d">{report.riskLevel} of 5</span>
          </div>
          <div className={r.meter} aria-label={`Risk level ${report.riskLevel} of 5`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <i key={n} className={n <= report.riskLevel ? r[`m${n}`] : ""} />
            ))}
          </div>
          <div className={r.meterLbl}>
            <span>Low</span>
            <span>Severe</span>
          </div>
          <dl className={r.facts}>
            <div>
              <dt>Compliance</dt>
              <dd className={r.warn}>{report.compliance}</dd>
            </div>
            <div>
              <dt>Earliest CSED</dt>
              <dd className="mono">{locked ? <Redact dark text="Mon 00, 0000" /> : report.earliestCsed ? fmtDate(report.earliestCsed, "short") : "None"}</dd>
            </div>
            <div>
              <dt>Latest notice</dt>
              <dd className="mono">
                {locked ? (
                  <Redact dark text="CP000, Mon 00" />
                ) : report.notice ? (
                  <>
                    {report.notice.code}, {fmtDate(report.notice.date, "short")}
                  </>
                ) : (
                  "None on file"
                )}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className={r.strip}>
        <YearStrip years={years} />
      </div>
      {tier && (
        <p className={r.tierNote}>
          <Tier full={false} dark /> Total balance, collection risk, compliance and your ten-year filing record.
        </p>
      )}
    </section>
  );
}

/* ───────── year-by-year ───────── */
export function YearTable({ locked = false, tier = false, data = SAMPLE_REPORT }: { locked?: boolean; tier?: boolean; data?: ReportModel }) {
  const { years, report, owedYears, filedByYou } = data;
  const m = (n: number) => (locked ? (n === 0 ? dash : <Redact />) : money(n));
  return (
    <section className={`${r.card} ${r.tableCard} ${locked ? r.tableLocked : ""}`} aria-labelledby="yby">
      <div className={r.cardHead}>
        <div>
          <h2 id="yby" className="h3">
            Year by year
          </h2>
          <p className="small" style={{ marginTop: 4 }}>
            From your IRS account and wage and income transcripts.
          </p>
        </div>
        <div className={r.headChips}>
          {tier && <Tier full />}
          {locked ? (
            <span className="chip chip-neutral">
              <Icon name="lock" /> Amounts and deadlines in the full report
            </span>
          ) : (
            <span className="chip chip-neutral">
              {filedByYou.length} of {years.length} years filed by you
            </span>
          )}
        </div>
      </div>

      <div className={r.band}>
        <YearBand years={years} showAmounts={!locked} />
      </div>

      <div className={`table-scroll ${r.tableWrap}`}>
        <table className={`table ${r.table}`}>
          <caption className="sr-only">Balance by tax year, 2015 to 2024</caption>
          <thead>
            <tr>
              <th scope="col">Tax year</th>
              <th scope="col">Return status</th>
              <th scope="col" className="money">Tax</th>
              <th scope="col" className="money">Penalties</th>
              <th scope="col" className="money">Interest</th>
              <th scope="col" className="money">Balance</th>
              <th scope="col" className="money">Collection deadline</th>
            </tr>
          </thead>
          <tbody>
            {years.map((y) => {
              const bal = yearBalance(y);
              return (
                <tr key={y.year} className={y.status === "U" || y.status === "S" ? r.trRisk : bal > 0 ? r.trOwe : undefined}>
                  <th scope="row" className={r.yr}>
                    {y.year}
                  </th>
                  <td>
                    <span className={`chip ${STATUS_CHIP[y.status]}`}>{STATUS_LABEL[y.status]}</span>
                    {y.note && !locked && <p className={r.note}>{y.note}</p>}
                  </td>
                  <td className="money">{m(y.tax)}</td>
                  <td className="money">{m(y.penalties)}</td>
                  <td className="money">{m(y.interest)}</td>
                  <td className={`money ${r.bal}`}>
                    {y.status === "U" ? <span className={r.na}>Not assessed</span> : locked ? (bal ? <Redact /> : "$0.00") : usd(bal)}
                  </td>
                  <td className="money">{y.csed ? locked ? <Redact text="Mon 00, 0000" /> : fmtDate(y.csed, "short") : dash}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" className={r.yr}>
                Total
              </th>
              <td className={r.totNote}>{owedYears.length} years with a balance</td>
              <td className="money">{locked ? <Redact /> : usd(report.tax)}</td>
              <td className="money">{locked ? <Redact /> : usd(report.penalties)}</td>
              <td className="money">{locked ? <Redact /> : usd(report.interest)}</td>
              <td className={`money ${r.bal}`}>{usd(report.balance)}</td>
              <td className="money">{dash}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* compact list for phones */}
      <ul className={r.mList}>
        {years.map((y) => {
          const bal = yearBalance(y);
          return (
            <li key={y.year}>
              <b className={r.mYr}>{y.year}</b>
              <span className={`chip ${STATUS_CHIP[y.status]}`}>{STATUS_LABEL[y.status]}</span>
              <span className={r.mAmt}>{y.status === "U" ? "No return" : bal ? locked ? <Redact /> : usd(bal) : "$0.00"}</span>
              {bal > 0 && !locked && (
                <small className={r.mSub}>
                  Tax {usd(y.tax)} · Penalties {usd(y.penalties)} · Interest {usd(y.interest)}
                  {y.csed ? ` · CSED ${fmtDate(y.csed, "short")}` : ""}
                </small>
              )}
            </li>
          );
        })}
        <li className={r.mTot}>
          <b className={r.mYr}>Total</b>
          <span />
          <span className={r.mAmt}>{usd(report.balance)}</span>
        </li>
      </ul>
    </section>
  );
}

/* ───────── plain English summary ───────── */
export function PlainSummary({ tier = false, data = SAMPLE_REPORT }: { tier?: boolean; data?: ReportModel }) {
  const { years, report, owedYears, unfiledYears, filedByYou } = data;
  const sfr = years.find((y) => y.status === "S");
  const fta = resolutionOptions.find((o) => o.id === "fta")!;
  const steps: { k: string; node: React.ReactNode }[] = [];
  if (unfiledYears.length)
    steps.push({
      k: "file",
      node: (
        <>
          <b>File {yearsLabel(unfiledYears)} first.</b> The IRS generally needs every required return on file before it will approve a payment plan or
          settlement.
        </>
      ),
    });
  if (sfr)
    steps.push({
      k: "sfr",
      node: (
        <>
          <b>Replace the {sfr.year} substitute return.</b> The IRS prepared it without your deductions or credits. Filing your own return often lowers
          the <span className="mono">{usd(yearBalance(sfr))}</span> balance.
        </>
      ),
    });
  // the penalty-relief call-out is specific to the sample case; live eligibility needs a specialist's review
  if (data.sample)
    steps.push({
      k: "fta",
      node: (
        <>
          <b>Ask for penalty relief on 2019.</b> {fta.detail}
        </>
      ),
    });
  if (report.notice)
    steps.push({
      k: "notice",
      node: (
        <>
          <b>Don&apos;t ignore the {report.notice.code}.</b> Once a payment plan is in place, most collection action stops.
        </>
      ),
    });
  if (!steps.length)
    steps.push({ k: "talk", node: <><b>Talk it through with your specialist.</b> They&apos;ll confirm what applies to you on your strategy call.</> });
  return (
    <section className={`${r.card} ${r.summary}`} aria-labelledby="plain">
      <div className={r.labelRow}>
        <h2 id="plain" className={r.label}>
          In plain English
        </h2>
        {tier && <Tier full />}
      </div>
      <p className={r.sumLead}>
        You&apos;ve filed {filedByYou.length} of the last {years.length} years.{" "}
        {owedYears.length ? (
          <>
            You owe <span className="mono">{usd(report.balance)}</span> across {yearsLabel(owedYears)}
          </>
        ) : (
          <>There&apos;s no balance on file</>
        )}
        {unfiledYears.length ? <>, and {yearsLabel(unfiledYears)} have no return on file.</> : "."}
      </p>
      <ol className={r.steps}>
        {steps.map((x) => (
          <li key={x.k}>
            <span>{x.node}</span>
          </li>
        ))}
      </ol>
      <div className={r.signed}>
        <span className="avatar" style={{ width: 32, height: 32, fontSize: 11 }}>
          {specialist.initials}
        </span>
        <div>
          <b>
            {specialist.name}, {specialist.title}
          </b>
          <small>{report.reviewed ? `Reviewed your transcripts on ${fmtDate(report.reviewed)}` : "Reviewing your transcripts"}</small>
        </div>
      </div>
    </section>
  );
}

/* ───────── notices + key dates ───────── */
export function NoticesAndDates({ tier = false, data = SAMPLE_REPORT }: { tier?: boolean; data?: ReportModel }) {
  const { report, owedYears } = data;
  const dates = [
    ...(report.notice ? [{ d: report.notice.date, t: `${report.notice.code} notice sent`, s: report.notice.title, tone: "amber" }] : []),
    ...(report.reviewed ? [{ d: report.reviewed, t: "Report reviewed", s: `By ${specialist.name}, EA`, tone: "" }] : []),
    ...owedYears
      .filter((y) => y.csed)
      .sort((a, b) => (a.csed! < b.csed! ? -1 : 1))
      .map((y, i) => ({ d: y.csed!, t: `Collection deadline, ${y.year}`, s: i === 0 ? "Earliest CSED on file" : y.assessed ? `Assessed ${fmtDate(y.assessed, "short")}` : "", tone: "" })),
  ];
  return (
    <div className={r.side}>
      <section className={r.card} aria-labelledby="notices">
        <div className={r.pad}>
          <div className={r.labelRow}>
            <h2 id="notices" className={r.label}>
              Notices on file
            </h2>
            {tier && <Tier full />}
          </div>
          {report.notice ? (
            <div className={r.notice}>
              <span className={r.noticeCode}>{report.notice.code}</span>
              <div>
                <b>{report.notice.title}</b>
                <small className="mono">Sent {fmtDate(report.notice.date, "short")}</small>
              </div>
              <span className="chip chip-amber">Action needed</span>
            </div>
          ) : (
            <p className="small">No IRS notices are on file on your transcripts.</p>
          )}
          {report.notice?.code === "CP504" && (
            <p className="small" style={{ marginTop: 14 }}>
              This is the IRS warning that it can start levying, beginning with a state tax refund. A final notice usually follows before wages or
              bank accounts can be levied.{data.sample ? " No levy or lien is recorded on your transcripts yet." : ""}
            </p>
          )}
        </div>
      </section>

      <section className={r.card} aria-labelledby="dates">
        <div className={r.pad}>
          <div className={r.labelRow}>
            <h2 id="dates" className={r.label}>
              Key dates
            </h2>
            {tier && <Tier full />}
          </div>
          <ul className={r.dates}>
            {dates.map((x) => (
              <li key={x.t}>
                <span className={`mono ${x.tone === "amber" ? r.dAmber : ""}`}>{fmtDate(x.d, "short")}</span>
                <div>
                  <b>{x.t}</b>
                  <small>{x.s}</small>
                </div>
              </li>
            ))}
          </ul>
          <p className="fine" style={{ marginTop: 14 }}>
            The IRS generally has ten years from assessment to collect (the CSED). Some actions, such as an offer in compromise, pause that clock.
          </p>
        </div>
      </section>
    </div>
  );
}

/* ───────── what to do next ───────── */
const OPT_ICON: Record<string, string> = { ia: "calendar", fta: "scale", oic: "doc", cnc: "shield" };

export function NextSteps({
  ctaHref,
  ctaLabel = "Book your strategy meeting",
  moreHref,
  tier = false,
  data = SAMPLE_REPORT,
}: {
  ctaHref?: string;
  ctaLabel?: string;
  moreHref?: string;
  tier?: boolean;
  data?: ReportModel;
}) {
  return (
    <section className={r.next} aria-labelledby="next">
      <div className={r.nextHead}>
        <div>
          <span className="eyebrow">What to do next</span>
          <h2 id="next" className="h2">
            Your likely options
          </h2>
          {tier && (
            <div style={{ marginTop: 12 }}>
              <Tier full />
            </div>
          )}
        </div>
        <div className="btn-row">
          {moreHref && (
            <Link href={moreHref} className="btn btn-secondary">
              Compare options
            </Link>
          )}
          {ctaHref && (
            <Link href={ctaHref} className="btn btn-primary">
              {ctaLabel} <Icon name="arrow" />
            </Link>
          )}
        </div>
      </div>

      <div className={r.opts}>
        {resolutionOptions.map((o, i) => (
          <article key={o.id} className={`${r.opt} ${i === 0 ? r.optBest : ""}`}>
            <div className={r.optTop}>
              <span className={r.optIc}>
                <Icon name={OPT_ICON[o.id]} size={18} />
              </span>
              {/* eligibility + detail are the sample case's; a live case gets them from a specialist, not from rules we haven't defined */}
              <span className={`chip ${data.sample ? o.tone : "chip-neutral"}`}>{data.sample ? o.eligibility : "Discuss on your call"}</span>
            </div>
            <h3 className="h4">{o.name}</h3>
            <p className={r.optSum}>{o.summary}</p>
            {data.sample && <p className={r.optDet}>{o.detail}</p>}
          </article>
        ))}
      </div>
      <p className="fine" style={{ marginTop: 20, maxWidth: 820 }}>
        Eligibility is an estimate based on your transcripts and the details you gave us. It is not a determination by the IRS. FreeTaxHistory is a
        private company and is not affiliated with the IRS. Resolution services are provided by Legal Tax Defense.
      </p>
    </section>
  );
}

/* ───────── locked preview of the paid sections ───────── */
const LOCKED = [
  { t: "In plain English", d: "Your summary and strategy, written by a tax specialist", lines: [92, 100, 84, 96, 70] },
  { t: "Notices on file", d: "Each IRS notice and what it means", lines: [88, 64, 94] },
  { t: "Key dates", d: "Collection deadlines for every balance", lines: [76, 90, 82, 68] },
  { t: "Your likely options", d: "Which relief programs you may qualify for", lines: [90, 72, 86] },
];

export function LockedRest() {
  return (
    <section className={r.lockedRest} aria-labelledby="locked-h">
      <h2 id="locked-h" className="sr-only">
        Sections in the full report
      </h2>
      <div className={r.ghosts} aria-hidden="true">
        {LOCKED.map((x) => (
          <div key={x.t} className={r.ghost}>
            <div className={r.ghostHead}>
              <b>{x.t}</b>
              <Icon name="lock" size={14} />
            </div>
            <small>{x.d}</small>
            <div className={r.ghostLines}>
              {x.lines.map((w, i) => (
                <i key={i} style={{ width: `${w}%` }} />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className={r.lockedPanel}>
        <UnlockPanel id="unlock" />
      </div>
    </section>
  );
}

/* ───────── full body (light) ───────── */
export function ReportBody({
  ctaHref,
  ctaLabel,
  moreHref,
  locked = false,
  tier = false,
  aside,
  data = SAMPLE_REPORT,
}: {
  data?: ReportModel;
  ctaHref?: string;
  ctaLabel?: string;
  moreHref?: string;
  locked?: boolean;
  tier?: boolean;
  /** Rendered between the year table and the detail sections (e.g. the meeting card). */
  aside?: React.ReactNode;
}) {
  if (locked)
    return (
      <div className={r.body}>
        <YearTable locked data={data} />
        <LockedRest />
      </div>
    );
  return (
    <div className={r.body}>
      {aside}
      <YearTable tier={tier} data={data} />
      <div className={r.pair}>
        <PlainSummary tier={tier} data={data} />
        <NoticesAndDates tier={tier} data={data} />
      </div>
      <NextSteps ctaHref={ctaHref} ctaLabel={ctaLabel} moreHref={moreHref} tier={tier} data={data} />
    </div>
  );
}
