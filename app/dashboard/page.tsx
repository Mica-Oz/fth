"use client";

import Link from "next/link";
import { useState } from "react";
import Icon from "@/app/ui/Icon";
import Money from "@/app/ui/Money";
import { YearStrip } from "@/app/ui/YearBand";
import { useFth, type ActivityItem } from "@/app/lib/fth";
import {
  activity,
  specialist,
  stages,
  usd,
  fmtDate,
  OFFER,
  type Stage,
} from "@/app/lib/sample";
import type { Consult } from "@/app/lib/proto";
import StageTracker, { doneThrough } from "./_components/StageTracker";
import { yearsLabel, type ReportModel } from "./_components/reportData";
import { useReport } from "./_components/useReport";
import { ExpeditedBanner, ExpediteReminder, MeetingCard, UNLOCK_HREF } from "./_components/Paid";
import a from "./_components/app.module.css";

const headFor = (firstName: string): Record<Stage, { title: string; text: string }> => ({
  authorize: {
    title: `Welcome, ${firstName}. One step to go.`,
    text: "Sign IRS Form 8821 so we can request your transcripts. It takes about three minutes, and it's read-only.",
  },
  received: {
    title: `Thanks, ${firstName}. Your authorization is in.`,
    text: "We verified your signed Form 8821 and are sending it to the IRS. Nothing else is needed from you right now.",
  },
  sent: {
    title: "Your request is with the IRS.",
    text: "The IRS usually releases transcripts in three to five business days. We'll text you as soon as they arrive.",
  },
  transcripts: {
    title: `Good news, ${firstName}: the IRS has responded.`,
    text: "Your transcripts arrived. An enrolled agent is reviewing them now, and your report should be ready within two business days.",
  },
  ready: {
    title: `Your report is ready, ${firstName}.`,
    text: "Every year the IRS has on file, what you owe, and what you can do about it, reviewed by an enrolled agent.",
  },
  resign: {
    title: `We need one more signature, ${firstName}.`,
    text: "The IRS couldn't process your authorization. Re-signing takes about two minutes, and then we'll pick up where we left off.",
  },
});

const NOW: Partial<Record<Stage, { title: string; text: string }>> = {
  received: {
    title: "Preparing your request for the IRS",
    text: "We're attaching your signed Form 8821 to a request for your account and wage transcripts. It's usually faxed within one business day.",
  },
  sent: {
    title: "Waiting on the IRS",
    text: "Your authorization was faxed to the IRS Central Authorization File on Dec 3. Once it's recorded, we pull transcripts for 2015 to 2024.",
  },
  transcripts: {
    title: `${specialist.name} is reviewing your transcripts`,
    text: "He's checking every year for balances, penalties, substitute returns and missing filings, and writing your plain-English summary.",
  },
};

function feedFor(stage: Stage) {
  const extra =
    stage === "transcripts"
      ? [
          {
            when: "Dec 8, 8:12 AM",
            text: "Transcripts for 2015–2024 received from the IRS.",
            fresh: true,
          },
        ]
      : [];
  const base =
    stage === "received"
      ? activity.slice(2)
      : stage === "resign"
        ? [
            {
              when: "Dec 4, 11:20 AM",
              text: "The IRS returned your Form 8821 unprocessed. Signature needs to be redone.",
              fresh: true,
            },
            ...activity,
          ]
        : activity;
  return [...extra, ...base.map((x) => ({ fresh: false, ...x }))];
}

function SpecialistCard() {
  return (
    <div className={`${a.card} ${a.cardPad}`}>
      <div className={a.agent}>
        <span
          className="avatar"
          style={{ width: 44, height: 44, fontSize: 14 }}
        >
          {specialist.initials}
        </span>
        <div>
          <b>{specialist.name}</b>
          <small>{specialist.title}, assigned to your case</small>
        </div>
      </div>
      <p className={a.agentText}>
        James reviews your transcripts and is your contact for questions about
        the report or your options.
      </p>
      <div className="btn-row">
        <Link href="/dashboard/messages" className="btn btn-secondary btn-sm">
          <Icon name="chat" /> Send a message
        </Link>
        <a
          href={`tel:${specialist.phone.replace(/\D/g, "")}`}
          className="btn btn-quiet btn-sm"
        >
          <span className="mono">{specialist.phone}</span>
        </a>
      </div>
    </div>
  );
}

const WAIT = [
  {
    id: "notices",
    t: "Find any IRS letters you've received",
    s: (
      <>
        Upload them in <Link href="/dashboard/documents">Documents</Link> so
        James can match them to your transcripts.
      </>
    ),
  },
  {
    id: "notify",
    t: "Choose how we reach you",
    s: (
      <>
        Text alerts are on. Change it in{" "}
        <Link href="/dashboard/settings">Settings</Link>.
      </>
    ),
  },
  {
    id: "learn",
    t: "Read how tax resolution works",
    s: (
      <>
        A five-minute overview of payment plans, penalty relief and settlements.{" "}
        <Link href="/tax-resolution">Read it</Link>.
      </>
    ),
  },
  {
    id: "number",
    t: `Save our number, ${specialist.phone}`,
    s: <>So you recognize the call if James needs to reach you.</>,
  },
];

function WhileYouWait() {
  const [done, setDone] = useState<Record<string, boolean>>({ notify: true });
  const count = Object.values(done).filter(Boolean).length;
  return (
    <section className={a.card}>
      <div className={a.cardHead}>
        <h3>While you wait</h3>
        <span className="small mono">
          {count} of {WAIT.length}
        </span>
      </div>
      <ul className={a.checklist}>
        {WAIT.map((w) => (
          <li key={w.id} className={done[w.id] ? a.isDone : undefined}>
            <label>
              <input
                type="checkbox"
                checked={!!done[w.id]}
                onChange={(e) =>
                  setDone((d) => ({ ...d, [w.id]: e.target.checked }))
                }
              />
              <span>
                <b>{w.t}</b>
                <small>{w.s}</small>
              </span>
            </label>
          </li>
        ))}
      </ul>
    </section>
  );
}

const fmtWhen = (iso: string) =>
  new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit", timeZone: "America/Chicago" });

function Activity({ stage, items }: { stage: Stage; items: ActivityItem[] | null }) {
  const feed = items
    ? items.map((x, i) => ({ when: fmtWhen(x.at), text: x.text, fresh: i === 0 && Date.now() - Date.parse(x.at) < 86400_000 }))
    : feedFor(stage);
  return (
    <section className={a.card}>
      <div className={a.cardHead}>
        <h3>Activity</h3>
        <span className="small">All times Central</span>
      </div>
      <ul className={a.feed}>
        {feed.length === 0 && (
          <li>
            <span>Nothing yet. Updates on your request will show up here.</span>
          </li>
        )}
        {feed.map((f) => (
          <li key={f.when + f.text} className={f.fresh ? a.feedNew : undefined}>
            <time>{f.when}</time>
            <span>{f.text}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function Overview() {
  const fth = useFth();
  const { stage, purchase, consult, hold, user } = fth;
  const h = headFor(user.firstName)[stage];
  const phone = user.phone || undefined;
  const inFlight =
    stage === "received" || stage === "sent" || stage === "transcripts";
  const readyEta =
    fth.mode === "live"
      ? fth.signedAt
        ? new Date(Date.parse(fth.signedAt) + 7 * 86400_000).toLocaleDateString("en-US", { month: "short", day: "numeric" })
        : "3–5 days"
      : stages[stages.length - 1].date.replace(/^Est\. /, "");

  return (
    <>
      <div className={a.head}>
        <div>
          <h2 className="h2">{h.title}</h2>
          <p>{h.text}</p>
        </div>
        {(inFlight || stage === "resign") && (
          <div className={a.headAside}>
            <div className={a.lbl}>
              {stage === "resign" ? "Report timing" : "Estimated ready"}
            </div>
            <div className={a.eta}>
              {stage === "resign" ? "Paused" : readyEta}
            </div>
            <small className="mono">Case {user.caseId}</small>
          </div>
        )}
      </div>

      {stage === "authorize" && <Authorize />}

      {stage === "resign" && (
        <>
          <div className={a.alert} role="alert">
            <span className={a.alertIc}>
              <Icon name="alert" size={20} />
            </span>
            <div>
              <h3>Re-sign needed</h3>
              <p>
                The IRS returned your Form 8821 without processing it, so your
                request is on hold. This happens to about one in twenty requests
                and is quick to fix.
              </p>
              <div className={a.reason}>
                <span>Reason from the IRS</span>
                The name on the form didn&apos;t match IRS records. Sign again
                using your name exactly as it appears on your last tax return.
              </div>
              <div className="btn-row" style={{ marginTop: 18 }}>
                <Link href="/start/resign" className="btn btn-primary">
                  Re-sign Form 8821 <Icon name="arrow" />
                </Link>
                <Link href="/dashboard/messages" className="btn btn-secondary">
                  Ask James
                </Link>
              </div>
            </div>
          </div>
          <div className={`${a.card} ${a.trackerCard} ${a.mt}`}>
            <div className={a.trackerTop}>
              <b>Request progress</b>
              <span className="chip chip-amber">On hold</span>
            </div>
            <StageTracker stage={stage} />
          </div>
          <div className={a.grid2}>
            <Activity stage={stage} items={fth.activity} />
            <SpecialistCard />
          </div>
        </>
      )}

      {inFlight && (
        <>
          {purchase ? (
            <ExpeditedBanner purchase={purchase} hold={hold} />
          ) : (
            // declined (or never saw) the $89 offer: keep it here until transcripts are in; skip people who said they owe under $10k
            fth.owedRange !== "lt10" && <ExpediteReminder />
          )}
          <div className={`${a.card} ${a.trackerCard}`}>
            <div className={a.trackerTop}>
              <b>Request progress</b>
              <span className="chip chip-filed">
                Step {doneThrough(stage) + 2} of {stages.length}, on track
              </span>
            </div>
            <StageTracker stage={stage} />
            {NOW[stage] && (
              <div className={a.nowPanel}>
                <span className={a.nowIc}>
                  <Icon
                    name={
                      stage === "transcripts"
                        ? "search"
                        : stage === "sent"
                          ? "fax"
                          : "doc"
                    }
                    size={18}
                  />
                </span>
                <div>
                  <b>{NOW[stage]!.title}</b>
                  <p>{fth.mode === "live" ? NOW[stage]!.text.replace(" on Dec 3", "") : NOW[stage]!.text}</p>
                </div>
              </div>
            )}
          </div>
          <div className={a.grid2}>
            <div className={a.stack}>
              {purchase && <MeetingCard consult={consult} phone={phone} />}
              <Activity stage={stage} items={fth.activity} />
            </div>
            <div className={a.stack}>
              <WhileYouWait />
              <SpecialistCard />
            </div>
          </div>
        </>
      )}

      {stage === "ready" && <ReadyLoader paid={!!purchase} consult={consult} phone={user.phone || undefined} />}
    </>
  );
}

function Authorize() {
  return (
    <>
      <div className={`${a.card} ${a.authCard}`}>
        <div>
          <span className="eyebrow">Finish your authorization</span>
          <h3 className="h3">Sign Form 8821 to start your report</h3>
          <p className="body" style={{ marginTop: 10, maxWidth: 560 }}>
            Form 8821 lets us receive your IRS transcripts. That&apos;s all it
            does. We can&apos;t file, pay, or speak to the IRS for you.
          </p>
          <ul className={a.authList}>
            <li>
              <Icon name="check" /> Read-only access to transcripts for 2015 to
              2024
            </li>
            <li>
              <Icon name="check" /> Signed on screen, no printing or mailing
            </li>
            <li>
              <Icon name="check" /> Revoke it any time in Settings
            </li>
          </ul>
          <div className="btn-row" style={{ marginTop: 26 }}>
            <Link href="/start" className="btn btn-primary btn-lg">
              Continue to Form 8821 <Icon name="arrow" />
            </Link>
            <Link href="/sample-report" className="btn btn-quiet">
              See a sample report
            </Link>
          </div>
        </div>
        <div className={a.authSide}>
          <div className={a.step}>
            <span>Account created</span>
            <b className={a.stepDone}>Done</b>
          </div>
          <div className={a.step}>
            <span>Phone verified</span>
            <b className={a.stepDone}>Done</b>
          </div>
          <div className={a.step}>
            <span>Sign Form 8821</span>
            <b className={a.stepTodo}>About 3 min</b>
          </div>
          <div className={a.step}>
            <span>IRS releases transcripts</span>
            <b>3–5 business days</b>
          </div>
          <div className={a.step}>
            <span>Report reviewed and ready</span>
            <b>We text you</b>
          </div>
        </div>
      </div>
      <div className={`${a.card} ${a.trackerCard} ${a.mt}`}>
        <div className={a.trackerTop}>
          <b>What happens after you sign</b>
        </div>
        <StageTracker stage="authorize" />
      </div>
    </>
  );
}

function ReadyLoader({ paid, consult, phone }: { paid: boolean; consult: Consult | null; phone?: string }) {
  const { model, loading, error } = useReport();
  if (model) return <Ready paid={paid && !model.locked} consult={consult} m={model} phone={phone} />;
  return (
    <div className={`${a.card} ${a.cardPad}`} aria-busy={loading}>
      <p className="body">{loading ? "Loading your report…" : error || "Your report is being prepared. Check back soon."}</p>
    </div>
  );
}

function Ready({ paid, consult, m, phone }: { paid: boolean; consult: Consult | null; m: ReportModel; phone?: string }) {
  const kpis = paid
    ? [
        { k: "Assessed tax", v: usd(m.report.tax) },
        {
          k: "Penalties and interest",
          v: usd(m.report.penalties + m.report.interest),
        },
        { k: "Collection risk", v: m.report.risk, amber: true },
        { k: "Earliest CSED", v: m.report.earliestCsed ? fmtDate(m.report.earliestCsed, "short") : "None" },
      ]
    : [
        { k: "Compliance", v: m.report.compliance, amber: true },
        { k: "Collection risk", v: m.report.risk, amber: true },
        {
          k: "Years filed by you",
          v: `${m.filedByYou.length} of ${m.years.length}`,
        },
        { k: "Years with a balance", v: `${m.owedYears.length}` },
      ];
  return (
    <>
      <section
        className={`tile-dark ${a.spot}`}
        style={{ position: "relative", overflow: "hidden" }}
      >
        <div className={a.spotGrid}>
          <div>
            <span className="eyebrow" style={{ color: "var(--sky)" }}>
              Reviewed by {specialist.name}, {specialist.title}
            </span>
            <p style={{ fontSize: 13, fontWeight: 600, color: "var(--tx-3)" }}>
              Total balance owed
            </p>
            <Money value={m.report.balance} style={{ marginTop: 10 }} />
            <p className={a.spotLede}>
              {m.owedYears.length ? <>Across {yearsLabel(m.owedYears)}, including penalties and interest.</> : <>No balance on file.</>}{" "}
              {m.unfiledYears.length ? <>{yearsLabel(m.unfiledYears)} have no return on file.</> : null}
            </p>
            {paid ? (
              <div className="btn-row" style={{ marginTop: 26 }}>
                <Link
                  href="/dashboard/report"
                  className="btn btn-primary btn-lg"
                >
                  Open my report <Icon name="arrow" />
                </Link>
                <Link
                  href="/dashboard/options"
                  className="btn btn-ghost btn-lg"
                >
                  See my options
                </Link>
              </div>
            ) : (
              <div className="btn-row" style={{ marginTop: 26 }}>
                <Link href="/dashboard/report" className="btn btn-ghost btn-lg">
                  Open my free report
                </Link>
              </div>
            )}
          </div>
          <div>
            <div className={a.spotKpis}>
              {kpis.map((x) => (
                <div key={x.k}>
                  <small>{x.k}</small>
                  <b className={x.amber ? a.amber : undefined}>{x.v}</b>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className={a.spotStrip}>
          <YearStrip years={m.years} />
        </div>
        {!paid && (
          <div className={a.spotUnlock}>
            <div>
              <b>
                {OFFER.unlock.headline} + a strategy call with a tax
                specialist
              </b>
              <p>
                Every year in detail, your notices and deadlines, the options
                you&apos;re likely eligible for, and a call to plan next steps.
              </p>
              
            </div>
            <Link href={UNLOCK_HREF} className="btn btn-primary btn-lg">
              Unlock for {OFFER.unlock.priceLabel} <Icon name="arrow" />
            </Link>
            <p className={a.spotFine}>{OFFER.unlockFine}</p>
          </div>
        )}
      </section>

      <div className={a.grid2}>
        <div className={a.stack}>
          <section className={a.card}>
            <div className={a.cardHead}>
              <h3>Your next steps</h3>
            </div>
            <ol className={a.nextList}>
              <li>
                <div>
                  <b>
                    {paid
                      ? "Read your report and James's summary"
                      : "Read your free report"}
                  </b>
                  <small>
                    {paid
                      ? "Year by year, with every balance, notice and deadline explained."
                      : "Your total balance, compliance status and ten-year filing record."}
                  </small>
                </div>
                <Link
                  href="/dashboard/report"
                  className="btn btn-secondary btn-sm"
                >
                  Open
                </Link>
              </li>
              {paid ? (
                <li>
                  <div>
                    <b>
                      {consult
                        ? "Strategy call booked"
                        : "Book your strategy call"}
                    </b>
                    <small>
                      {consult
                        ? `${fmtDate(consult.date, "short")}, ${consult.time}, with ${specialist.name}.`
                        : "Included with your purchase. Go through your options with a tax specialist."}
                    </small>
                  </div>
                  <Link href="/book" className="btn btn-secondary btn-sm">
                    {consult ? "Change" : "Book"}
                  </Link>
                </li>
              ) : (
                <li>
                  <div>
                    <b>Unlock your full report and a strategy call</b>
                    <small>
                      {OFFER.unlock.priceLabel}, one time. Every year in detail, your
                      options, and a call with a tax specialist.
                    </small>
                  </div>
                  <Link href={UNLOCK_HREF} className="btn btn-secondary btn-sm">
                    Unlock
                  </Link>
                </li>
              )}
              {m.unfiledYears.length > 0 && (
              <li>
                <div>
                  <b>Plan to file {yearsLabel(m.unfiledYears)}</b>
                  <small>
                    Most relief options require every return to be on file
                    first.
                  </small>
                </div>
                <Link
                  href="/dashboard/messages"
                  className="btn btn-secondary btn-sm"
                >
                  Ask
                </Link>
              </li>
              )}
            </ol>
          </section>
          {paid && <MeetingCard consult={consult} phone={phone} />}
        </div>
        <div className={a.stack}>
          {paid ? (
            m.report.notice && (
            <div className="notice notice-amber">
              <Icon name="alert" />
              <span>
                <b>{m.report.notice.code} on file.</b> The IRS sent a {m.report.notice.title.toLowerCase()} on{" "}
                {new Date(m.report.notice.date + "T12:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric" })}. Setting up a plan soon keeps your options open.
              </span>
            </div>
            )
          ) : m.sample && (
            <div className="notice notice-amber">
              <Icon name="alert" />
              <span>
                <b>Your transcripts show IRS collection activity.</b> Your full
                report lists each notice on file, what it means and the
                deadlines that apply.
              </span>
            </div>
          )}
          <SpecialistCard />
        </div>
      </div>
    </>
  );
}
