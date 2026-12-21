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
  { icon: "mail", title: "Notices", text: "A final notice starts a 30-day clock." },
  { icon: "bars", title: "Levies", text: "Money taken from your bank or paycheck." },
  { icon: "doc", title: "Liens", text: "A public claim on your property." },
];

const STEPS = ["Pay $89 once", "Book your call", "We request the hold"];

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
      <p className={auth.asideLede}>Expediting adds a specialist to your case now.</p>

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
        <span className={f.hotFlag}>
          <i aria-hidden="true" /> Time-sensitive
        </span>
        <h1>{OFFER.expedite.headline}</h1>
        <p>
          {owedLabel ? (
            <>
              You told us you owe <b>{owedLabel.replace(/^More/, "more")}</b>.{" "}
            </>
          ) : null}
          Don&apos;t wait on your report to act.
        </p>
      </div>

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

      <section className={`${f.hot} ${f.gap}`} aria-labelledby="expedite-offer">
        <div className={f.hotHead}>
          <h2 id="expedite-offer" className={f.hotName} style={{ marginTop: 0 }}>
            {OFFER.expedite.name}
          </h2>
          <span className={f.hotPrice}>
            <b>{OFFER.expedite.priceLabel}</b>
            <small>one-time</small>
          </span>
        </div>
        <ul className={f.hotGets}>
          {OFFER.expedite.includes.map((t) => (
            <li key={t}>
              <Icon name="check" size={15} />
              <span>{t}</span>
            </li>
          ))}
        </ul>
        <div className={f.hotActions}>
          <Link href="/checkout?plan=expedite" className={`btn btn-lg ${f.hotCta}`}>
            Expedite for {OFFER.expedite.priceLabel} <Icon name="arrow" />
          </Link>
          <Link href="/dashboard" className={f.hotSkip}>
            No thanks, continue free
          </Link>
        </div>
        <p className={f.hotFine}>{OFFER.fine}</p>
      </section>

      <ol className={f.mini} aria-label="How it works">
        {STEPS.map((label, i) => (
          <li key={label}>
            <span className={f.stepN} aria-hidden="true">
              {i + 1}
            </span>
            {label}
          </li>
        ))}
      </ol>
      <p className={`fine ${f.miniFine}`}>The hold needs Form 2848 (power of attorney). Your specialist handles it on the call.</p>
    </AuthShell>
  );
}
