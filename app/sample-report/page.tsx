import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/app/ui/PageHero";
import SiteFooter from "@/app/ui/SiteFooter";
import Icon from "@/app/ui/Icon";
import { ReportHeader, ReportBody } from "@/app/dashboard/_components/Report";
import ReportActions from "@/app/dashboard/_components/ReportActions";
import { OFFER } from "@/app/lib/sample";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: "Sample tax history report",
  description:
    "See exactly what you get: a full FreeTaxHistory report for a sample client, with every tax year, balances, collection deadlines and options explained.",
};

const READ = [
  { icon: "chart", t: "One number that adds up", d: "Your total balance, split into tax, penalties and interest, matched to the cent against the year-by-year table." },
  { icon: "calendar", t: "Ten years, side by side", d: "Filed, unfiled, balance due, or a substitute return the IRS filed for you. Every year from 2015 to 2024." },
  { icon: "shieldCheck", t: "Read by a professional", d: "An enrolled agent reviews every report and writes the plain-English summary before you see it." },
];

export default function SampleReportPage() {
  return (
    <>
      <PageHero
        eyebrow="Sample report"
        title={
          <>
            What your report <span className="grad-text">will show</span>
          </>
        }
        lede="A complete report for Dana, a made-up client. The summary is free; the full detail and a strategy call are a one-time $89 unlock."
      >
        <div className="btn-row">
          <Link href="/signup" className="btn btn-primary btn-lg">
            Get my free report <Icon name="arrow" />
          </Link>
          <a href="#report" className="btn btn-ghost btn-lg">
            Jump to the report
          </a>
        </div>
      </PageHero>

      <main>
        <section className={s.intro}>
          <div className={`wrap ${s.read}`}>
            {READ.map((r) => (
              <div key={r.t}>
                <span className={s.ic}>
                  <Icon name={r.icon} size={18} />
                </span>
                <h2 className="h4">{r.t}</h2>
                <p className="small" style={{ marginTop: 6 }}>
                  {r.d}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section id="report" className={s.report}>
          <div className="wrap">
            <div className={s.label}>
              <span className="chip chip-blue">Sample, not a real person</span>
              <p className="small">Names, numbers and dates are illustrative. Figures are consistent throughout, as they would be in your report.</p>
            </div>
            <div className={s.tiers}>
              <div>
                <span className="chip chip-mint">
                  <Icon name="check" /> In the free report
                </span>
                <p>Your total balance, collection risk, compliance status and the ten-year filing record (the summary at the top).</p>
              </div>
              <div>
                <span className="chip chip-blue">
                  <Icon name="lock" /> Full report, {OFFER.unlock.priceLabel}
                </span>
                <p>
                  The year-by-year amounts and collection deadlines, notices on file, the plain-English summary and strategy, your likely options,
                  and a strategy call with a tax specialist.
                </p>
              </div>
              <p className={`fine ${s.tiersFine}`}>
                Below is the full version so you can see everything, with each section labeled. The $89 unlock is a one-time payment.
              </p>
            </div>
            <ReportHeader sample tier actions={<ReportActions download={false} />} />
            <ReportBody tier ctaHref="/signup" ctaLabel="Get my free report" />
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
