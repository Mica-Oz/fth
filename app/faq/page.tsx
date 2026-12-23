import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/app/ui/PageHero";
import SiteFooter from "@/app/ui/SiteFooter";
import Icon from "@/app/ui/Icon";
import { specialist, OFFER } from "@/app/lib/sample";
import TopicNav from "./_components/TopicNav";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: "FAQ — FreeTaxHistory",
  description: "Answers about the free IRS tax history report, Form 8821, timing, joint and business reports, pricing, resolution and your account.",
};

type QA = { q: string; a: React.ReactNode };
type Group = { id: string; title: string; intro: string; items: QA[] };

const GROUPS: Group[] = [
  {
    id: "report",
    title: "The report",
    intro: "What you get, what it costs, and why it's free.",
    items: [
      {
        q: "Is the tax history report really free?",
        a: (
          <>
            Yes — your filing record, total balance and compliance status are free, with no card to enter and nothing to cancel. The full
            detail is part of an optional {OFFER.unlock.priceLabel}. See <Link href="#pricing">Pricing</Link>.
          </>
        ),
      },
      {
        q: "What's the catch?",
        a: "There isn't one hidden in the fine print. We offer the report free because some people who see it will want help resolving what it shows, and we hope they'll consider our resolution partner, Legal Tax Defense. Many people just read their report and move on, and that's fine.",
      },
      {
        q: "What does the report show?",
        a: "Free: ten years of your IRS record (2015–2024) — which years are filed, unfiled or have a substitute return the IRS filed for you — plus your total balance and your compliance status. With the optional $89: your balance split into tax, penalties and interest for every year, the collection deadline (CSED) for each balance, notices on file, your likely options, and a strategy call with a tax specialist.",
      },
      {
        q: "Is FreeTaxHistory part of the IRS?",
        a: "No. We're a private company. With your signed Form 8821 we request your official IRS transcripts and turn them into a report you can actually read.",
      },
      {
        q: "Other companies charge for this. Why would I use you?",
        a: "Pulling and interpreting transcripts is real work, and some firms charge several hundred dollars for it. Your summary is free, the full detail and a strategy call are $89, and every report is still reviewed by an enrolled agent before you see it.",
      },
    ],
  },
  {
    id: "pricing",
    title: "Pricing",
    intro: "What's free, what the paid options cover, and what they can't promise.",
    items: [
      {
        q: "Is it really free?",
        a: "Yes. Your filing record for every year, your total balance and your compliance status are free. There's no card on file and nothing renews.",
      },
      {
        q: "What are the paid options?",
        a: (
          <>
            Both are optional, one-time and $89. The full report unlock gives you your full report — every year in detail with tax, penalties, interest and collection deadlines, the notices on file, and your likely options — and
            a strategy call with a tax specialist. If you tell us you owe $10,000 or more, you&apos;ll also be offered the expedited review right after you sign
            your 8821: for the same $89 it adds a request for a temporary collections hold, and includes the full report and the call. You can decline either and keep the free report.
          </>
        ),
      },
      {
        q: "Is a collections hold guaranteed?",
        a: "No. A tax specialist requests a temporary hold on collection activity; the IRS decides whether to grant it and for how long. Acting for you with the IRS also needs a separate authorization (Form 2848), which your specialist walks you through. Your 8821 is read-only.",
      },
      {
        q: "Do the paid options cover resolving my balance?",
        a: "No. They cover the full report and the strategy call. If you want Legal Tax Defense to resolve your balance, that plan is quoted separately, in writing, before any work begins. It doesn't pay anything toward what you owe the IRS.",
      },
      {
        q: "Can I get a refund?",
        a: (
          <>
            Our refund policy is being finalized. If you have a question about a payment, <Link href="/contact">contact us</Link>.
          </>
        ),
      },
    ],
  },
  {
    id: "8821",
    title: "Form 8821 & privacy",
    intro: "The one form you sign, and what it does and doesn't allow.",
    items: [
      {
        q: "What is Form 8821?",
        a: "It's the IRS's Tax Information Authorization. It lets a named party receive your tax information for the years and tax types listed on the form. It is not a power of attorney.",
      },
      {
        q: "What can you do with my 8821 — and what can't you do?",
        a: "We can receive your transcripts: filings, balances, penalties, interest and notices. We can't file or change returns, make or redirect payments, receive refunds, or speak to the IRS on your behalf.",
      },
      {
        q: "Can I revoke it?",
        a: (
          <>
            Yes, at any time. You can ask us to withdraw it, or send the IRS a revocation yourself. The steps are on our{" "}
            <Link href="/security#revoke">security page</Link>.
          </>
        ),
      },
      {
        q: "Is my information safe?",
        a: (
          <>
            We treat it as the most sensitive data you have. It&apos;s encrypted in transit and at rest, your SSN is masked after you enter
            it, and every sign-in requires a code sent to your phone. More detail on our <Link href="/security">security page</Link>.
          </>
        ),
      },
      {
        q: "Do you sell my data?",
        a: "No. Your information is used to prepare your report and, only if you ask for help, to work on your case with Legal Tax Defense.",
      },
    ],
  },
  {
    id: "timing",
    title: "Timing",
    intro: "How long each step takes, and what can slow it down.",
    items: [
      {
        q: "How long does it take?",
        a: "Signing up and signing the 8821 takes about five minutes. Most reports are ready three to five business days later; occasionally it takes a little longer if the IRS is backlogged.",
      },
      {
        q: "How will I know when my report is ready?",
        a: "We'll text and email you, and the report appears in your dashboard. You can also check the status at any time — each step is shown with its date.",
      },
      {
        q: "What could delay my report?",
        a: "The most common reasons are a name or address that doesn't match IRS records, a missing spouse signature on a joint request, or IRS processing delays around holidays and filing season. If we need anything from you, we'll tell you exactly what.",
      },
    ],
  },
  {
    id: "joint",
    title: "Joint & business",
    intro: "Couples who file together, and owners with a business EIN.",
    items: [
      {
        q: "We filed jointly. Can my spouse be included?",
        a: "Yes. Choose married filing jointly during sign-up. The IRS requires each spouse to authorize separately, so your spouse signs their own 8821 — we'll send them a secure link.",
      },
      {
        q: "Can I get a report for my business?",
        a: "Yes, if the business has its own EIN. Add it during sign-up and an authorized officer signs a business 8821. Business income and payroll tax balances appear in their own section.",
      },
      {
        q: "Do joint and business reports cost anything extra?",
        a: "No. The free report is free for joint and business filers too, and the paid options are the same price.",
      },
    ],
  },
  {
    id: "resolution",
    title: "Resolution",
    intro: "If your report shows a balance you want help with.",
    items: [
      {
        q: "Who provides resolution services?",
        a: "Legal Tax Defense, our resolution partner. Cases are handled by enrolled agents and tax attorneys who are licensed to represent taxpayers before the IRS.",
      },
      {
        q: "Who qualifies for resolution services?",
        a: "Generally, people who owe $10,000 or more across all years. Below that, the IRS's own online payment plan is often the simplest route.",
      },
      {
        q: "I started a resolution with another company. Can you help?",
        a: "Often, yes. If progress has stalled, your report shows where things actually stand with the IRS today, and a specialist can review what's already been filed before suggesting next steps.",
      },
      {
        q: "How do I start?",
        a: "Get your free report, then book a strategy call with a tax specialist (part of the optional $89 full report). If a resolution plan makes sense, it's quoted separately before anything starts.",
      },
    ],
  },
  {
    id: "account",
    title: "Account",
    intro: "Signing in, getting help, and closing your account.",
    items: [
      {
        q: "Why do I need a code every time I sign in?",
        a: "Your report contains your SSN and IRS balances, so we use two-step sign-in: your password plus a one-time code sent to your phone. We'll never call or text asking you for that code.",
      },
      {
        q: "Can I talk to a human?",
        a: (
          <>
            Yes. Call {specialist.phone}, Monday–Friday, 8am–8pm ET, or use our <Link href="/contact">contact page</Link>. A real person
            answers.
          </>
        ),
      },
      {
        q: "How do I download my report?",
        a: "The free summary is view-only on your dashboard. Once you unlock the full report ($89, with a strategy call), open it and choose Download PDF. Your signed 8821 and fax confirmation are in Documents.",
      },
      {
        q: "How do I close my account?",
        a: "Contact support and we'll close it. If you'd also like us to withdraw your Form 8821, say so and we'll confirm when it's done.",
      },
    ],
  },
];

export default function FAQ() {
  const total = GROUPS.reduce((n, g) => n + g.items.length, 0);
  return (
    <>
      <PageHero
        tone="light"
        eyebrow="Help center"
        title="Frequently asked questions"
        lede={`${total} straight answers about the report, pricing, Form 8821, timing and what comes after. Can't find yours? A real person is a phone call away.`}
      />

      <main className="section" style={{ paddingTop: 64 }}>
        <div className={`wrap ${s.layout}`}>
          <TopicNav topics={GROUPS.map((g) => ({ id: g.id, title: g.title, count: g.items.length }))} />

          <div className={s.groups}>
            {GROUPS.map((g) => (
              <section key={g.id} id={g.id} className={s.group} aria-labelledby={`${g.id}-h`}>
                <header className={s.groupHead}>
                  <h2 id={`${g.id}-h`} className="h2">{g.title}</h2>
                  <p className="small">{g.intro}</p>
                </header>
                <div>
                  {g.items.map((f) => (
                    <details key={f.q} className={`qa ${s.qa}`}>
                      <summary>
                        {f.q}
                        <Icon name="plus" />
                      </summary>
                      <div className="qa-body">{f.a}</div>
                    </details>
                  ))}
                </div>
              </section>
            ))}

            <div className={`tile tile-mint ${s.help}`}>
              <div>
                <h2 className="h3">Still have a question?</h2>
                <p className="body" style={{ marginTop: 6 }}>
                  Call {specialist.phone}, Monday–Friday, 8am–8pm ET, or send us a message.
                </p>
              </div>
              <div className="btn-row">
                <Link href="/contact" className="btn btn-primary">Contact us</Link>
                <Link href="/how-it-works" className="btn btn-secondary">How it works</Link>
              </div>
            </div>
          </div>
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
