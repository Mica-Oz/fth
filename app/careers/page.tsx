import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/app/ui/PageHero";
import SiteFooter from "@/app/ui/SiteFooter";
import Icon from "@/app/ui/Icon";
import InterestForm from "./_components/InterestForm";
import s from "./careers.module.css";

export const metadata: Metadata = { title: "Careers" };

const WHO = [
  { title: "Enrolled agents and CPAs", text: "Review transcripts, check our reports for accuracy, and explain findings to clients in plain language." },
  { title: "Tax attorneys", text: "Handle the cases that need legal representation — appeals, liens, levies and complex disputes." },
  { title: "Resolution specialists and mediators", text: "Work with clients and the IRS to set up payment plans, abatements and settlements." },
  { title: "Client support", text: "Be the person who answers the phone. Calm, patient, and good at making the confusing feel manageable." },
];

export default function CareersPage() {
  return (
    <>
      <PageHero
        tone="light"
        eyebrow="Careers"
        title="Do careful work for people who are worried"
        lede="Tax professionals, tax lawyers and mediators are always welcome to reach out. We're growing, and we keep our eyes open for people who explain things well and tell clients the truth."
      />

      <main>
        <section className={s.statusSec}>
          <div className={`wrap ${s.status}`}>
            <div className={s.statusFig}>
              <span className={s.zero}>0</span>
              <div>
                <b>Open roles right now</b>
                <p>We don&apos;t have any positions posted at the moment. We&apos;d rather say so than leave old listings up.</p>
              </div>
            </div>
            <div className={s.statusSide}>
              <span className="chip chip-neutral">
                <Icon name="clock" /> Checked December 2026
              </span>
              <a href="#interest" className="btn btn-primary">
                Leave your details <Icon name="arrow" />
              </a>
            </div>
          </div>
        </section>

        <section className="section">
          <div className={`wrap ${s.split}`}>
            <div>
              <span className="eyebrow">Who we usually hire</span>
              <h2 className="h1">The people behind every report</h2>
              <p className="lede" style={{ marginTop: 20 }}>
                When roles open, they&apos;re usually in one of these areas — across
                FreeTaxHistory and our resolution partner, Legal Tax Defense.
              </p>
            </div>
            <ul className={s.roles}>
              {WHO.map((w) => (
                <li key={w.title}>
                  <h3 className="h4">{w.title}</h3>
                  <p>{w.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section surface-canvas" id="interest" style={{ scrollMarginTop: 24 }}>
          <div className={`wrap ${s.split}`}>
            <div>
              <span className="eyebrow">Stay in touch</span>
              <h2 className="h1">Be first to hear when something opens</h2>
              <p className="body" style={{ marginTop: 20, maxWidth: 460 }}>
                Leave your details and the kind of work you do. We keep them on file and reach out directly when a matching role opens. You
                can ask us to delete them at any time.
              </p>
              <div className={`tile tile-mint ${s.how}`}>
                <span className="tile-label">How we work</span>
                <p className="tile-text">
                  Plain English, read-only by default, honest about fit, and no bait and switch.{" "}
                  <Link href="/about">Read what that means in practice</Link>.
                </p>
              </div>
            </div>
            <InterestForm />
          </div>
        </section>
      </main>
      <SiteFooter cta={false} />
    </>
  );
}
