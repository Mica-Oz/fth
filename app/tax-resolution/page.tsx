import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/app/ui/PageHero";
import SiteFooter from "@/app/ui/SiteFooter";
import Icon from "@/app/ui/Icon";
import { totals, usd, specialist, resolutionOptions, OFFER } from "@/app/lib/sample";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: "Tax resolution — FreeTaxHistory",
  description: "Tax resolution services by Legal Tax Defense for people who owe the IRS $10,000 or more: payment plans, penalty relief, settlements and help filing past-due returns.",
};

const sampleFor = (id: string) => resolutionOptions.find((o) => o.id === id);

const OPTIONS: {
  id: string;
  icon: string;
  name: string;
  what: string;
  fit: string;
  tradeoff: string;
}[] = [
  {
    id: "unfiled",
    icon: "doc",
    name: "Filing unfiled returns",
    what: "Preparing and filing any years the IRS has no return for — or replacing a substitute return the IRS filed for you with an accurate one.",
    fit: "You have missing years. Almost every other option requires you to be current on filing first, so this usually comes first.",
    tradeoff: "Filing can show a balance where none was assessed yet. A real return is often lower than an IRS substitute, though, because it includes your deductions.",
  },
  {
    id: "ia",
    icon: "calendar",
    name: "Installment agreement",
    what: "A monthly payment plan with the IRS. Once it's in place, most collection action — levies, garnishments — stops while you keep paying.",
    fit: "You can pay the full balance over time. Balances under $50,000 can usually use a streamlined plan with little paperwork.",
    tradeoff: "Interest and a reduced failure-to-pay penalty keep accruing until it's paid off, and missed payments can default the agreement.",
  },
  {
    id: "fta",
    icon: "scale",
    name: "First-time penalty abatement",
    what: "A one-time administrative waiver of failure-to-file and failure-to-pay penalties for a single tax year.",
    fit: "You had a clean record for the three years before the year in question and have filed everything required.",
    tradeoff: "It removes penalties, not the tax itself, and it's generally available once. Interest on the removed penalties comes off too.",
  },
  {
    id: "oic",
    icon: "bars",
    name: "Offer in Compromise",
    what: "An agreement to settle for less than the full balance, based on what the IRS calculates you can realistically pay.",
    fit: "Your income, expenses and assets mean you couldn't pay the full amount before the collection deadline.",
    tradeoff: "Many offers are rejected, it requires full financial disclosure, and you must stay compliant for five years afterward. We'll tell you plainly if it's a long shot.",
  },
  {
    id: "cnc",
    icon: "shield",
    name: "Currently Not Collectible",
    what: "The IRS agrees to pause collection because paying would leave you unable to cover basic living expenses.",
    fit: "Your income barely covers necessities by IRS standards, and you have little in the way of assets.",
    tradeoff: "The debt doesn't go away and interest continues. The IRS reviews your situation periodically and may file a lien.",
  },
];

const PROCESS = [
  { icon: "doc", title: "Your free report", text: "Your transcripts show what's owed, which years are open, and your collection deadlines. This is the starting point — no guessing." },
  { icon: "phone", title: "A strategy call", text: `A tax specialist goes over your full report and your situation with you. It's part of the optional ${OFFER.unlock.priceLabel}, offered after you sign up.` },
  { icon: "pen", title: "A written plan, quoted separately", text: "Which option fits, why the others don't, what it costs and roughly how long it takes — in writing, before you agree to anything." },
  { icon: "shieldCheck", title: "Representation", text: "If you go ahead, your specialist files a power of attorney (Form 2848) and deals with the IRS for you, through to resolution." },
];

export default function TaxResolution() {
  return (
    <>
      <PageHero
        eyebrow="Tax resolution by Legal Tax Defense"
        title={
          <>
            A plan for what you owe, <span className="grad-text">built on your real numbers</span>
          </>
        }
        lede="If your report shows $10,000 or more owed to the IRS, our resolution partner can help you settle it — with a plan based on your transcripts, explained before you commit."
      >
        <div className="btn-row">
          <Link href="/signup" className="btn btn-primary btn-lg">
            Get my free report <Icon name="arrow" />
          </Link>
          <Link href="/sample-report" className="btn btn-ghost btn-lg">
            See a sample report
          </Link>
        </div>
      </PageHero>

      <main>
        {/* ───────── Who qualifies ───────── */}
        <section className="section">
          <div className={`wrap ${s.qual}`}>
            <div>
              <span className="eyebrow">Who it&apos;s for</span>
              <div className={s.threshold}>
                <span className={s.thLabel}>Owed to the IRS, across all years</span>
                <div className={s.thFig}>
                  <sup>$</sup>10,000<span>+</span>
                </div>
              </div>
            </div>
            <div className={s.qualCopy}>
              <h2 className="h2">Resolution services are for balances of $10,000 or more</h2>
              <p className="body">
                Below that, the IRS&apos;s own online payment plan is usually the simplest route, and you probably don&apos;t need to pay
                anyone to set it up. Your free report tells you which side of the line you&apos;re on — tax, penalties and interest
                included.
              </p>
              <ul className={s.qualList}>
                <li><Icon name="check" /> You owe $10,000 or more, on one year or several</li>
                <li><Icon name="check" /> You have unfiled years, or the IRS filed a substitute return for you</li>
                <li><Icon name="check" /> You&apos;ve received a collection notice such as a CP504 or a final notice of intent to levy</li>
                <li><Icon name="check" /> You started with another firm and it stalled — we can pick up from where things stand</li>
              </ul>
              <div className="notice notice-blue" style={{ marginTop: 28 }}>
                <Icon name="info" />
                <span>
                  The sample report owes {usd(totals.balance)} across three years with two unfiled — a typical case for a strategy call.
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── Options ───────── */}
        <section className="section surface-canvas">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">The options</span>
                <h2 className="h1">What the IRS actually offers</h2>
              </div>
              <p>
                There&apos;s no secret program. These are the standard IRS options, and most cases use one or two of them. Here&apos;s what
                each one really means — including the catch.
              </p>
            </div>

            <div className={s.opts}>
              {OPTIONS.map((o) => {
                const sample = sampleFor(o.id);
                return (
                  <article key={o.id} className={s.opt}>
                    <header className={s.optHead}>
                      <span className={s.optIc}><Icon name={o.icon} size={20} /></span>
                      <h3 className="h3">{o.name}</h3>
                      {sample ? (
                        <span className={`chip ${sample.tone} ${s.optChip}`}>Sample case: {sample.eligibility.toLowerCase()}</span>
                      ) : (
                        <span className={`chip chip-unfiled ${s.optChip}`}>Sample case: needed first</span>
                      )}
                    </header>
                    <p className={s.optWhat}>{o.what}</p>
                    <dl className={s.optDl}>
                      <div>
                        <dt>Usually a fit when</dt>
                        <dd>{o.fit}</dd>
                      </div>
                      <div>
                        <dt>The trade-off</dt>
                        <dd>{o.tradeoff}</dd>
                      </div>
                    </dl>
                  </article>
                );
              })}
            </div>
            <p className="small" style={{ marginTop: 24, maxWidth: 760 }}>
              Sample-case labels refer to the sample report and are illustrative. Eligibility for your situation depends on your
              transcripts and finances, and the IRS makes the final decision on every option.
            </p>
          </div>
        </section>

        {/* ───────── Process ───────── */}
        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">How it works</span>
                <h2 className="h1">From report to resolved</h2>
              </div>
              <p>You decide at every step. A resolution plan is quoted in writing, and nothing is filed or charged for it until you&apos;ve agreed.</p>
            </div>
            <ol className={s.proc}>
              {PROCESS.map((p, i) => (
                <li key={p.title}>
                  <div className={s.procTop}>
                    <span className={s.procIc}><Icon name={p.icon} size={18} /></span>
                    <span className={s.procN}>Step {i + 1}</span>
                  </div>
                  <h3 className="h4">{p.title}</h3>
                  <p>{p.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ───────── Who does the work ───────── */}
        <section className="section-sm">
          <div className="wrap">
            <div className={`tile tile-dark ${s.pro}`}>
              <div className={s.proCopy}>
                <span className="tile-label">Who does the work</span>
                <h2 className="h2" style={{ color: "#fff", marginTop: 14 }}>Licensed professionals, not call-center scripts</h2>
                <p className="tile-text" style={{ marginTop: 16 }}>
                  Only certain people are allowed to represent you before the IRS. Legal Tax Defense cases are handled by two of them:
                </p>
                <div className={s.roles}>
                  <div>
                    <h3 className="h4">Enrolled agents</h3>
                    <p>
                      Federally licensed by the IRS and specializing in tax. They can represent you on any tax matter — collections,
                      audits, appeals — and handle most resolution cases end to end.
                    </p>
                  </div>
                  <div>
                    <h3 className="h4">Tax attorneys</h3>
                    <p>
                      Licensed lawyers who focus on tax law. They step in where legal questions come up — for example complex business
                      liabilities, or anything with a potential legal dimension.
                    </p>
                  </div>
                </div>
              </div>
              <aside className={s.card}>
                <div className={s.cardTop}>
                  <span className="avatar" style={{ width: 48, height: 48, fontSize: 15 }}>{specialist.initials}</span>
                  <div>
                    <b>{specialist.name}</b>
                    <span>{specialist.title} · Legal Tax Defense</span>
                  </div>
                </div>
                <ul className={s.cardList}>
                  <li><Icon name="check" /> Reviews your report and finances</li>
                  <li><Icon name="check" /> Files Form 2848 to represent you</li>
                  <li><Icon name="check" /> Calls and writes to the IRS for you</li>
                  <li><Icon name="check" /> Keeps you updated in your dashboard</li>
                </ul>
                <p className="fine" style={{ marginTop: 14 }}>Sample specialist shown for illustration.</p>
              </aside>
            </div>
          </div>
        </section>

        {/* ───────── Honest expectations + CTA ───────── */}
        <section className="section">
          <div className={`wrap ${s.honest}`}>
            <div>
              <span className="eyebrow">Straight talk</span>
              <h2 className="h1">What we won&apos;t promise</h2>
              <p className="lede" style={{ marginTop: 18 }}>
                Tax resolution has a reputation for big promises. We&apos;d rather tell you the truth up front.
              </p>
            </div>
            <ul className={s.wont}>
              <li>
                <b>We won&apos;t promise &ldquo;pennies on the dollar&rdquo;.</b>
                <span>Settlements happen, but only when your finances support one. If an Offer in Compromise is unlikely, we&apos;ll say so.</span>
              </li>
              <li>
                <b>We won&apos;t charge for a plan you haven&apos;t seen.</b>
                <span>
                  Your report summary is free. The strategy call is part of the optional {OFFER.unlock.priceLabel}. Resolution fees are quoted
                  separately, in writing, before any work begins.
                </span>
              </li>
              <li>
                <b>We can&apos;t make the IRS decide faster.</b>
                <span>
                  Some options resolve in weeks; an offer can take many months. A temporary collections hold can be requested, but the
                  IRS decides whether to grant it and for how long.
                </span>
              </li>
            </ul>
          </div>
          <div className="wrap">
            <div className={`tile tile-mint ${s.book}`}>
              <div>
                <h2 className="h2">Start with your free report</h2>
                <p className="body" style={{ marginTop: 10 }}>
                  Once you&apos;ve signed up you can book a strategy call with a tax specialist for a one-time {OFFER.unlock.priceLabel}, or
                  just keep the free report. Questions first? Call us.
                </p>
              </div>
              <div className="btn-row">
                <Link href="/signup" className="btn btn-primary btn-lg">Get my free report</Link>
                <a href={`tel:${specialist.phone.replace(/\D/g, "")}`} className="btn btn-secondary btn-lg">
                  <Icon name="phone" /> {specialist.phone}
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
