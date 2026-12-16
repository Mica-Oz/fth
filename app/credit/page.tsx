import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/app/ui/PageHero";
import SiteFooter from "@/app/ui/SiteFooter";
import Icon from "@/app/ui/Icon";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: "Free credit report — FreeTaxHistory",
  description: "Where to get your free credit report, and how IRS tax debt does — and doesn't — show up on it.",
};

const STEPS = [
  { title: "Go to AnnualCreditReport.com", text: "It's the official site set up under federal law for free reports from Equifax, Experian and TransUnion." },
  { title: "Verify your identity", text: "You'll answer a few questions only you should know. Use your home network, not public Wi-Fi." },
  { title: "Download all three reports", text: "Each bureau can show something different, so check all three. You can request them weekly, free." },
  { title: "Dispute anything that's wrong", text: "Each bureau has an online dispute process. Errors you correct can raise your score." },
];

export default function Credit() {
  return (
    <>
      <PageHero
        tone="light"
        eyebrow="Free credit report"
        title="Your credit report is free too — just not from us"
        lede="We focus on your IRS record. For your credit report, the official free source is AnnualCreditReport.com. Here's how to get it, and how tax debt fits into the picture."
      >
        <div className="btn-row">
          <a href="https://www.annualcreditreport.com" target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-lg">
            Go to AnnualCreditReport.com <Icon name="external" />
          </a>
          <Link href="/signup" className="btn btn-secondary btn-lg">Get my free tax report</Link>
        </div>
      </PageHero>

      <main>
        <section className="section">
          <div className={`wrap ${s.split}`}>
            <div>
              <span className="eyebrow">How to get it</span>
              <h2 className="h2">Four steps, about ten minutes</h2>
              <p className="body" style={{ marginTop: 14, maxWidth: 420 }}>
                Be wary of look-alike sites that ask for a card &ldquo;for verification&rdquo;. The official site never needs one.
              </p>
            </div>
            <ol className={s.steps}>
              {STEPS.map((st, i) => (
                <li key={st.title}>
                  <span className={s.n}>{i + 1}</span>
                  <div>
                    <h3 className="h4">{st.title}</h3>
                    <p>{st.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="section surface-canvas">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">Tax debt and credit</span>
                <h2 className="h1">Does what you owe the IRS show up?</h2>
              </div>
              <p>Usually not directly. But it can still matter when you borrow — here&apos;s the honest version.</p>
            </div>
            <div className={s.facts}>
              <div className="tile">
                <span className="chip chip-mint">Generally no</span>
                <h3 className="h4" style={{ marginTop: 16 }}>The balance itself</h3>
                <p className="tile-text">The IRS doesn&apos;t report your balance to the credit bureaus, so it doesn&apos;t appear as a debt on your credit report.</p>
              </div>
              <div className="tile">
                <span className="chip chip-mint">Not since 2018</span>
                <h3 className="h4" style={{ marginTop: 16 }}>Federal tax liens</h3>
                <p className="tile-text">The three bureaus stopped including tax liens on credit reports in 2018. A lien is still a public record, though, and lenders can find it.</p>
              </div>
              <div className="tile">
                <span className="chip chip-amber">Can matter</span>
                <h3 className="h4" style={{ marginTop: 16 }}>When you borrow</h3>
                <p className="tile-text">Mortgage and some other lenders ask about tax debt directly, and an unresolved balance or lien can hold up approval.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="section-sm">
          <div className="wrap">
            <div className={`tile tile-mint ${s.pair}`}>
              <div>
                <h2 className="h3">See both halves of your financial picture</h2>
                <p className="body" style={{ marginTop: 8, maxWidth: 620 }}>
                  Your credit report shows what you owe lenders. Your tax history report shows what you owe the IRS — balances, unfiled
                  years and collection deadlines. Both are free.
                </p>
              </div>
              <Link href="/how-it-works" className="btn btn-primary">How the tax report works</Link>
            </div>
            <p className="fine" style={{ marginTop: 18, maxWidth: 760 }}>
              FreeTaxHistory isn&apos;t affiliated with AnnualCreditReport.com or the credit bureaus, and doesn&apos;t pull or store your
              credit report.
            </p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
