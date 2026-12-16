import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/app/ui/PageHero";
import SiteFooter from "@/app/ui/SiteFooter";
import Icon from "@/app/ui/Icon";
import { Mark } from "@/app/ui/Logo";
import s from "./about.module.css";

export const metadata: Metadata = {
  title: "About us",
  description: "Why FreeTaxHistory exists, how we're connected to Legal Tax Defense, and the principles we work by.",
};

const PRINCIPLES = [
  {
    title: "Plain English, always",
    text: "Transcripts are written in transaction codes. Your report isn't. If a sentence needs a tax professional to decode it, we rewrite it.",
  },
  {
    title: "Read-only by default",
    text: "Form 8821 lets us see your transcripts — nothing more. We can't file, pay, or speak for you, and you can revoke access whenever you like.",
  },
  {
    title: "Honest about fit",
    text: "Not everyone qualifies for every program, and the IRS decides case by case. If you don't need professional help, we'll tell you so.",
  },
  {
    title: "No bait and switch",
    text: "The report is free and stays free. If you want help afterward, you'll see what it involves and what it costs before anything starts.",
  },
];

const NOT = [
  "We are not the IRS or any government agency.",
  "We never ask for payment to see your report.",
  "We never promise a settlement amount before reviewing your case.",
  "We don't sell your personal information.",
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        eyebrow="About us"
        title={
          <>
            We make your IRS record <span className="grad-text">readable</span>
          </>
        }
        lede="FreeTaxHistory exists for one reason: most people who owe the IRS have never seen the full picture. We get it for you, explain it in plain English, and show you the honest options."
      />

      <main>
        {/* mission statement */}
        <section className={`section ${s.missionSec}`}>
          <div className={`wrap ${s.mission}`}>
            <div>
              <span className="eyebrow">Mission &amp; culture</span>
              <p className={s.statement}>
                Helping people resolve their tax issues <span className="accent">honestly, efficiently and transparently</span>
              </p>
            </div>
            <div className={s.missionBody}>
              <p className="lede">
                Your IRS tax history holds every return filed, every payment made, every balance, penalty and interest charge — and whether
                there are liens, levies or audits in progress. It&apos;s the single most useful document for understanding where you stand.
              </p>
              <p className="body">
                The IRS doesn&apos;t make it easy to read. Transcripts arrive as pages of codes and dates, one year at a time. So we request
                them on your behalf, have an enrolled agent review them, and turn them into one report that shows what&apos;s filed, what
                isn&apos;t, what you owe, and how long the IRS has to collect it.
              </p>
            </div>
          </div>
        </section>

        {/* LTD relationship */}
        <section className="section surface-canvas">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">How we&apos;re set up</span>
                <h2 className="h1">Free report. Optional help. Two companies, clearly labeled.</h2>
              </div>
              <p>
                FreeTaxHistory is a private company working with Legal Tax Defense, a tax resolution firm. Here&apos;s exactly how that works
                — including how we make money.
              </p>
            </div>

            <div className={s.flow}>
              <div className={`tile ${s.flowCard}`}>
                <div className={s.flowTop}>
                  <Mark size={34} />
                  <span className="chip chip-mint">Free</span>
                </div>
                <h3 className="h3">FreeTaxHistory</h3>
                <p className="body">Requests your IRS transcripts with your signed Form 8821 and turns them into your tax history report.</p>
                <ul className={s.ticks}>
                  <li><Icon name="check" /> Read-only access to your transcripts</li>
                  <li><Icon name="check" /> Reviewed by an enrolled agent</li>
                  <li><Icon name="check" /> No card, no obligation</li>
                </ul>
              </div>

              <div className={s.flowMid} aria-hidden="true">
                <span>Only if you ask</span>
                <i />
                <Icon name="arrow" size={18} />
              </div>

              <div className={`tile ${s.flowCard}`}>
                <div className={s.flowTop}>
                  <span className={s.ltdMark}>
                    <Icon name="scale" size={18} />
                  </span>
                  <span className="chip chip-neutral">Paid service</span>
                </div>
                <h3 className="h3">Legal Tax Defense</h3>
                <p className="body">
                  Our resolution partner. Their attorneys, enrolled agents and specialists can represent you before the IRS to set up a
                  plan.
                </p>
                <ul className={s.ticks}>
                  <li><Icon name="check" /> For balances of $10,000 or more</li>
                  <li><Icon name="check" /> Fees explained before you agree</li>
                  <li><Icon name="check" /> Separate engagement, your choice</li>
                </ul>
              </div>

              <div className={`tile tile-dark ${s.money}`}>
                <span className="tile-label">How we make money</span>
                <h3 className="tile-title" style={{ marginTop: 12 }}>The report is free because some people want help afterward</h3>
                <p className="tile-text">
                  Your filing record, total balance and compliance status are free. Some people add the full detail and a strategy meeting
                  for a one-time $89, and some go on to work with Legal Tax Defense — that&apos;s what pays for the free reports.
                  You&apos;re never required to buy anything or hire anyone.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* principles */}
        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">How we work</span>
                <h2 className="h1">Four rules we work by</h2>
              </div>
              <p>
                Tax relief has a reputation problem, and much of it is earned. These are the rules we use to stay on the right side of it.
              </p>
            </div>
            <ol className={s.principles}>
              {PRINCIPLES.map((p, i) => (
                <li key={p.title}>
                  <span className={s.pNum}>{i + 1}</span>
                  <h3 className="h3">{p.title}</h3>
                  <p className="body">{p.text}</p>
                </li>
              ))}
            </ol>

            <div className={`tile tile-mint ${s.never}`}>
              <div>
                <span className="tile-label">Worth saying plainly</span>
                <h3 className="tile-title" style={{ marginTop: 10 }}>What we&apos;ll never do</h3>
              </div>
              <ul>
                {NOT.map((n) => (
                  <li key={n}>
                    <Icon name="shieldCheck" size={18} />
                    {n}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* next */}
        <section className="section-sm" style={{ paddingTop: 0 }}>
          <div className={`wrap ${s.next}`}>
            <Link href="/partnerships" className={s.nextCard}>
              <Icon name="users" size={20} />
              <b>Partner with us</b>
              <span>For CPAs, financial advisors and attorneys.</span>
            </Link>
            <Link href="/careers" className={s.nextCard}>
              <Icon name="user" size={20} />
              <b>Careers</b>
              <span>Tax professionals, attorneys and support.</span>
            </Link>
            <Link href="/contact" className={s.nextCard}>
              <Icon name="phone" size={20} />
              <b>Contact</b>
              <span>(888) 555-0142 · Mon–Fri, 8am–8pm ET</span>
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
