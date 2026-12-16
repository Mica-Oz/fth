"use client";

import Icon from "@/app/ui/Icon";
import { useFth } from "@/app/lib/fth";
import { resolutionOptions, specialist, usd } from "@/app/lib/sample";
import { MeetingCard, UnlockPanel } from "../_components/Paid";
import { report, unfiledYears, yearsLabel } from "../_components/reportData";
import a from "../_components/app.module.css";
import o from "./page.module.css";

const ICON: Record<string, string> = { ia: "calendar", fta: "scale", oic: "doc", cnc: "shield" };

const WHY: Record<string, { why: string; needs: string[] }> = {
  ia: {
    why: `Your total balance of ${usd(report.balance)} is under the $50,000 limit for a streamlined agreement, so the IRS doesn't require a full financial statement.`,
    needs: [`File ${yearsLabel(unfiledYears)}`, "Agree to a monthly payment the IRS accepts", "Stay current on future taxes"],
  },
  fta: {
    why: "First-time relief looks at the three years before 2019. 2016 and 2017 are clean, but 2018 is a substitute return with penalties. Replacing it with a real return could change that, which is why this is a maybe.",
    needs: ["No significant penalties in the prior three years", "All required returns filed", "Tax paid, or in a payment plan"],
  },
  oic: {
    why: "Whether an offer makes sense depends on what you could reasonably pay before your collection deadlines. That needs your income, expenses and assets.",
    needs: ["Full financial disclosure (Form 433-A OIC)", "IRS application fee, unless you qualify as low-income", "All required returns filed"],
  },
  cnc: {
    why: "Based on the income you reported at sign-up, you can cover the IRS allowable living expenses for your household, so a hardship pause is unlikely.",
    needs: ["Income below allowable expenses", "Financial statement (Form 433-F)", "Periodic IRS review"],
  },
};

export default function OptionsPage() {
  const p = useFth();
  const paid = !!p.purchase;
  // the personalised path/eligibility below is the sample case's; live cases get it from a specialist (no rules engine yet)
  const personal = paid && p.stage === "ready" && p.mode === "prototype";

  return (
    <>
      <div className={a.head}>
        <div>
          <h2 className="h2">Your options</h2>
          <p>
            {personal
              ? "What the IRS offers people in your situation, and how likely each one is for you. These are estimates from your transcripts, not IRS decisions. Your strategy meeting turns them into a plan."
              : "The main ways the IRS lets people resolve a balance, in plain English. Which ones fit you depends on your transcripts and finances."}
          </p>
        </div>
      </div>

      {personal ? (
        <div className={o.path}>
          <span className="avatar" style={{ width: 40, height: 40, fontSize: 13 }}>
            {specialist.initials}
          </span>
          <div>
            <b>Suggested path from {specialist.name}, EA</b>
            <ol>
              <li>File {yearsLabel(unfiledYears)}</li>
              <li>Request penalty relief on 2019</li>
              <li>Set up a streamlined installment agreement</li>
            </ol>
          </div>
        </div>
      ) : (
        <div className={o.gate}>
          <Icon name="lock" size={16} />
          <p>
            {paid
              ? "Your likely eligibility for each option appears here once your report is ready."
              : "Your likely eligibility for each option, and a suggested path from a tax specialist, are part of your full report."}
          </p>
          {!paid && (
            <a href="#unlock" className="btn btn-secondary btn-sm">
              See what&apos;s included
            </a>
          )}
        </div>
      )}

      <div className={o.list}>
        {resolutionOptions.map((op, i) => (
          <article key={op.id} className={`${a.card} ${o.opt} ${personal && i === 0 ? o.best : ""}`}>
            <div className={o.optMain}>
              <div className={o.optHead}>
                <span className={o.ic}>
                  <Icon name={ICON[op.id]} size={18} />
                </span>
                <h3 className="h4">{op.name}</h3>
                {personal && <span className={`chip ${op.tone}`}>{op.eligibility}</span>}
              </div>
              <p className={o.sum}>{op.summary}</p>
              {personal && <p className={o.detail}>{op.detail}</p>}
            </div>
            <div className={o.optWhy}>
              {personal && (
                <>
                  <p className={o.k}>Why we think so</p>
                  <p className={o.whyText}>{WHY[op.id].why}</p>
                </>
              )}
              <p className={o.k} style={personal ? { marginTop: 16 } : undefined}>
                What it takes
              </p>
              <ul className={o.needs}>
                {WHY[op.id].needs.map((n) => (
                  <li key={n}>
                    <Icon name="check" size={14} />
                    {n}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>

      <div className={o.lower}>
        {paid ? <MeetingCard consult={p.consult} /> : <UnlockPanel id="unlock" compact />}
      </div>
      <p className="fine" style={{ marginTop: 20, maxWidth: 820 }}>
        Estimates only, not a determination by the IRS. FreeTaxHistory is a private company and is not affiliated with the IRS. Resolution services
        are provided by Legal Tax Defense.
      </p>
    </>
  );
}
