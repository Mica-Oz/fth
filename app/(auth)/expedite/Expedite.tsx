"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import Icon from "@/app/ui/Icon";
import { useFth } from "@/app/lib/fth";
import { OFFER, specialist } from "@/app/lib/sample";
import AuthShell, { Assurances, StripLine, Timeline } from "../_components/AuthShell";
import { optLabel } from "../start/model";
import auth from "../_components/auth.module.css";
import f from "../_components/funnel.module.css";

const COLLECTION = [
  {
    icon: "mail",
    title: "Notices",
    text: "Letters asking for payment, then a final notice of intent to levy. Each one has a response window.",
  },
  {
    icon: "bars",
    title: "Levies",
    text: "After a final notice, the IRS can take funds from a bank account or part of each paycheck.",
  },
  {
    icon: "doc",
    title: "Liens",
    text: "A public claim against your property that can make it harder to sell, refinance or borrow.",
  },
];

export default function Expedite() {
  const proto = useFth();
  const [preview, setPreview] = useState<string | null>(null);

  // ?owed=<range> previews the personalised copy without going through /start
  useEffect(() => {
    setPreview(new URLSearchParams(window.location.search).get("owed"));
  }, []);

  const owed = preview ?? proto.owedRange;
  const owedLabel = owed && owed !== "unsure" ? optLabel("owed", owed) : null;
  const paid = proto.ready && !!proto.purchase;

  const aside = (
    <>
      <h2 className={auth.asideTitle}>Your free report is still on its way</h2>
      <p className={auth.asideLede}>
        Expediting doesn&apos;t replace it. It adds a specialist working on your case now, while the IRS releases your transcripts.
      </p>

      <div className={`glass ${auth.card} ${auth.asideBlock}`}>
        <div className={auth.cardHead}>
          <span>Your strategy call host</span>
          <span className="chip chip-sky-d">30 min</span>
        </div>
        <div className={auth.cardName}>{specialist.name}</div>
        <div className={auth.cardRows}>
          <div>
            <span>Credential</span>
            <b>{specialist.title}</b>
          </div>
          <div>
            <span>Price</span>
            <b>$89.00 one-time</b>
          </div>
        </div>
      </div>

      <div className={auth.asideBlock}>
        <div className={auth.asideLabel}>Your case so far</div>
        <Timeline
          items={[
            { state: "done", title: "Form 8821 signed", meta: "Today" },
            { state: "now", title: "Request sent to the IRS", meta: "1 business day" },
            { state: "next", title: "Transcripts and free report", meta: "3–5 days" },
          ]}
        />
      </div>

      <Assurances
        items={[
          { icon: "card", text: "One payment of $89. No subscription, nothing to cancel." },
          { icon: "shield", text: "Saying no doesn't change your free report." },
        ]}
      />
    </>
  );

  return (
    <AuthShell
      wide
      aside={aside}
      strip={<StripLine step="Optional" title="Expedite your case" note="One-time $89 · your free report is unaffected" />}
    >
      {paid && (
        <div className={`notice notice-mint ${f.banner}`}>
          <Icon name="check" />
          <span>
            <b>You&apos;ve already paid.</b>{" "}
            {proto.consult ? (
              <Link href="/dashboard" style={{ fontWeight: 600, textDecoration: "underline" }}>
                Go to your dashboard
              </Link>
            ) : (
              <Link href="/book" style={{ fontWeight: 600, textDecoration: "underline" }}>
                Book your strategy call
              </Link>
            )}
          </span>
        </div>
      )}

      <div className={f.head}>
        <span className="chip chip-amber">Based on your answers</span>
        <h1>{OFFER.expedite.headline}</h1>
        <p>
          {owedLabel ? (
            <>
              You told us you owe <b>{owedLabel.replace(/^More/, "more")}</b>.{" "}
            </>
          ) : null}
          Based on your answers, you may be in active collection status. You don&apos;t have to wait for your report to start doing
          something about it.
        </p>
      </div>

      <section className={f.sec} aria-labelledby="what-collection">
        <h2 id="what-collection" className={f.h2}>
          What active collection can mean
        </h2>
        <p className={f.sub}>
          Not everyone who owes is in collection, and your transcripts will show exactly where you stand. When an account is in collection, it
          usually involves some of these.
        </p>
        <div className={f.three}>
          {COLLECTION.map((c) => (
            <div key={c.title}>
              <b>
                <Icon name={c.icon} size={16} /> {c.title}
              </b>
              <p>{c.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className={f.sec} aria-labelledby="what-you-get">
        <h2 id="what-you-get" className={f.h2}>
          What $89 gets you
        </h2>
        <ul className={f.checks} style={{ marginTop: 14 }}>
          {OFFER.expedite.includes.map((t) => (
            <li key={t}>
              <Icon name="check" size={16} />
              <span>{t}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className={f.sec} aria-labelledby="how-it-works">
        <h2 id="how-it-works" className={f.h2} style={{ marginBottom: 18 }}>
          How it works
        </h2>
        <ol className={f.steps}>
          <li>
            <span className={f.stepN} aria-hidden="true">1</span>
            <div>
              <b>Pay $89 once</b>
              <p>A simple card payment. No subscription.</p>
            </div>
          </li>
          <li>
            <span className={f.stepN} aria-hidden="true">2</span>
            <div>
              <b>Book your strategy call</b>
              <p>
                Pick a 30-minute slot with {specialist.name}, {specialist.title}, by phone or video. You&apos;ll go over what you owe, any notices
                you&apos;ve received, and your options.
              </p>
            </div>
          </li>
          <li>
            <span className={f.stepN} aria-hidden="true">3</span>
            <div>
              <b>Your specialist requests a temporary hold</b>
              <p>They ask the IRS to pause collection activity while your case is reviewed. The IRS decides whether to grant it and for how long.</p>
              <div className={`notice notice-blue ${f.note}`}>
                <Icon name="info" />
                <span>
                  Your Form 8821 lets us read your records, not act for you. To contact the IRS on your behalf, a specialist needs a separate
                  authorization, Form 2848 (power of attorney). They&apos;ll walk you through it on your call.
                </span>
              </div>
            </div>
          </li>
        </ol>
      </section>

      <div className={f.pay}>
        <div className={f.payTop}>
          <div>
            <div className={f.payName}>{OFFER.expedite.name}</div>
            <div className={f.price}>
              <b>{OFFER.priceLabel}</b>
              <span>one-time</span>
            </div>
          </div>
        </div>
        <div className={f.payActions}>
          <Link href="/checkout?plan=expedite" className="btn btn-primary btn-lg">
            Expedite for {OFFER.priceLabel} <Icon name="arrow" />
          </Link>
          <Link href="/dashboard" className="btn btn-secondary btn-lg">
            No thanks, continue with my free report
          </Link>
        </div>
        <p className={`fine ${f.fine}`}>{OFFER.fine}</p>
      </div>
    </AuthShell>
  );
}
