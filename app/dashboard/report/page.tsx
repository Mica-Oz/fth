"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/app/ui/Icon";
import { useFth } from "@/app/lib/fth";
import { stages, OFFER } from "@/app/lib/sample";
import { ReportHeader, ReportBody } from "../_components/Report";
import ReportActions from "../_components/ReportActions";
import StageTracker from "../_components/StageTracker";
import { MeetingCard } from "../_components/Paid";
import { SAMPLE_REPORT } from "../_components/reportData";
import { useReport } from "../_components/useReport";
import a from "../_components/app.module.css";

export default function ReportPage() {
  const p = useFth();
  const [preview, setPreview] = useState(false);
  const ready = p.stage === "ready";
  const { model, loading, error } = useReport(ready);
  // locked = unpaid; in live mode Resolve Core also withholds the detail server-side until paid
  const paid = !!p.purchase && !(ready && model?.locked);
  const { markReportViewed } = p;

  useEffect(() => {
    if (ready) markReportViewed();
  }, [ready, markReportViewed]);

  if (!ready && !preview) return <Locked onPreview={() => setPreview(true)} />;
  if (ready && !model)
    return (
      <div className={`${a.card} ${a.cardPad}`} aria-busy={loading}>
        <p className="body">{loading ? "Loading your report…" : error || "Your report is being prepared. Check back soon."}</p>
      </div>
    );
  const data = ready && model ? model : SAMPLE_REPORT;

  return (
    <>
      {!ready && (
        <div className={a.previewBar}>
          <div>
            <Icon name="eye" size={18} />
            <span>
              <b>Sample preview.</b> This is Dana, a made-up client. Your own report replaces it when it&apos;s ready.
            </span>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => setPreview(false)}>
            Back to status
          </button>
        </div>
      )}
      {ready && !paid && (
        <div className={a.previewBar}>
          <div>
            <Icon name="lock" size={18} />
            <span>
              <b>Your free report.</b> Year-by-year detail, notices and options are in the full report.
            </span>
          </div>
          <a href="#unlock" className="btn btn-primary btn-sm">
            Unlock for {OFFER.unlock.priceLabel}
          </a>
        </div>
      )}
      <ReportHeader actions={<ReportActions download={ready && paid} />} sample={!ready} locked={!paid} data={data} />
      <ReportBody
        data={data}
        locked={!paid}
        ctaHref={p.consult ? undefined : "/book"}
        ctaLabel="Book your strategy call"
        moreHref="/dashboard/options"
        aside={ready && paid ? <MeetingCard consult={p.consult} wide phone={p.user.phone || undefined} /> : undefined}
      />
    </>
  );
}

const INCLUDES = [
  { i: "chart", t: "Your exact balance", d: "Tax, penalties and interest, to the cent, as of the day we pull your transcripts." },
  { i: "calendar", t: "Ten years, year by year", d: "Which years are filed, unfiled, owed, or filed by the IRS for you." },
  { i: "clock", t: "Deadlines and notices", d: "Collection deadlines for each balance and any IRS notices on file." },
  { i: "scale", t: "Options, in plain English", d: "Which relief programs you likely qualify for, reviewed by an enrolled agent." },
];

function Locked({ onPreview }: { onPreview: () => void }) {
  const { stage, mode, signedAt } = useFth();
  const eta =
    mode === "live"
      ? new Date((signedAt ? Date.parse(signedAt) : Date.now()) + 7 * 86400_000).toLocaleDateString("en-US", { month: "long", day: "numeric" })
      : stages[stages.length - 1].date.replace(/^Est\. /, "");
  const copy =
    stage === "authorize"
      ? { h: "Your report starts with one signature", t: "Once you sign Form 8821, we request your transcripts from the IRS. Most reports are ready three to five business days later.", cta: { href: "/start", label: "Sign Form 8821" } }
      : stage === "resign"
        ? { h: "Your report is on hold", t: "The IRS returned your Form 8821 unprocessed. Re-sign it and we'll pick up right where we left off.", cta: { href: "/start/resign", label: "Re-sign Form 8821" } }
        : { h: `Your report should be ready by ${eta}`, t: "We're waiting on the IRS and then an enrolled agent reviews every year before you see it. We'll text and email you the moment it's ready.", cta: { href: "/dashboard", label: "View progress" } };

  return (
    <>
    <div className={`${a.card} ${a.locked}`}>
      <div>
        <span className={a.lockIc}>
          <Icon name="lock" size={22} />
        </span>
        <h2 className="h2">{copy.h}</h2>
        <p className="body" style={{ marginTop: 14, maxWidth: 520 }}>
          {copy.t}
        </p>
        <div className="btn-row" style={{ marginTop: 26 }}>
          <Link href={copy.cta.href} className="btn btn-primary">
            {copy.cta.label} <Icon name="arrow" />
          </Link>
          <button className="btn btn-secondary" onClick={onPreview}>
            <Icon name="eye" /> Preview a sample report
          </button>
        </div>
      </div>
      <div className={a.lockedSide}>
        <StageTracker stage={stage} vertical />
      </div>
    </div>
    <h3 className="h4" style={{ margin: "36px 0 16px" }}>What your report will include</h3>
    <div className={a.includes}>
      {INCLUDES.map((x) => (
        <div key={x.t} className={`${a.card} ${a.cardPad}`}>
          <span className={a.incIc}><Icon name={x.i} size={18} /></span>
          <b>{x.t}</b>
          <p>{x.d}</p>
        </div>
      ))}
    </div>
    </>
  );
}
