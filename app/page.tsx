import Link from "next/link";
import SiteHeader from "@/app/ui/SiteHeader";
import SiteFooter from "@/app/ui/SiteFooter";
import Icon from "@/app/ui/Icon";
import Money from "@/app/ui/Money";
import { YearBand, YearStrip } from "@/app/ui/YearBand";
import { totals, OFFER, resolutionOptions, fmtDate, usd, specialist } from "@/app/lib/sample";
import s from "./home.module.css";

const TRUST = [
  { icon: "lock", title: "256-bit encryption", text: "Your SSN is encrypted in transit and at rest, and masked after entry." },
  { icon: "doc", title: "IRS Form 8821 — read-only", text: "We can view transcripts. We can't file, pay, or change anything." },
  { icon: "shieldCheck", title: "Reviewed by professionals", text: "Every report is checked by an enrolled agent before you see it.", mint: true },
  { icon: "card", title: "Free. No credit card.", text: "Your filing record, balance and compliance status cost nothing. Anything more is optional." },
];

const FAQ = [
  {
    q: "Is FreeTaxHistory part of the IRS?",
    a: "No. We're a private company. With your signed Form 8821 we request your official IRS transcripts and turn them into a report you can actually read.",
  },
  {
    q: "What does Form 8821 let you do?",
    a: "It's a read-only authorization. It lets us receive your tax transcripts — nothing else. We can't file returns, make payments, or speak for you, and you can revoke it whenever you want.",
  },
  {
    q: "Is the report really free?",
    a: "Yes. Your filing record, total balance and compliance status are free, with no card on file and nothing to cancel. An optional $89 adds the full year-by-year detail and a strategy call with a tax specialist.",
  },
  {
    q: "What's the $89 for?",
    a: "It's optional and one-time. It unlocks every year in detail — tax, penalties, interest, notices and collection deadlines — plus a strategy call with a tax specialist. If you owe $10,000 or more, you can choose the expedited review for the same $89, which also adds a request for a temporary collections hold. The IRS decides whether to grant a hold.",
  },
  {
    q: "How long does it take?",
    a: "About five minutes to sign up and sign, then typically three to five business days for the IRS to release your transcripts. We'll text you the moment your report is ready.",
  },
  {
    q: "We filed jointly. Can my spouse be included?",
    a: "Yes. Choose married filing jointly during sign-up and your spouse signs their own authorization. Business owners can add a business, too.",
  },
];

export default function Home() {
  return (
    <>
      {/* ───────── Midnight entrance ───────── */}
      <section className={`on-dark ${s.hero}`}>
        <div className="glow" />
        <SiteHeader tone="dark" />
        <div className={`wrap ${s.heroIn}`}>
          <div className={`${s.heroCopy} rise`}>
            <span className={s.announce}>
              <b>Free</b>
              <span>Your confidential IRS tax report, 2015–2024</span>
            </span>
            <h1 className="display">
              Don&apos;t let what you owe be a <span className="grad-text">mystery</span>
            </h1>
            <p className="lede">
              See every year the IRS has on file — filed, unfiled and substitute returns — your total balance and whether you&apos;re
              compliant. Free, in plain English.
            </p>
            <div className="btn-row" style={{ marginTop: 36 }}>
              <Link href="/signup" className="btn btn-primary btn-lg">
                Get my free report <Icon name="arrow" />
              </Link>
              <Link href="/sample-report" className="btn btn-ghost btn-lg">
                See a sample report
              </Link>
            </div>
            <ul className={s.micro}>
              <li><Icon name="check" /> No credit card</li>
              <li><Icon name="clock" /> About 5 minutes</li>
              <li><Icon name="revoke" /> Revoke any time</li>
            </ul>
          </div>

          <div className={`${s.stage} rise rise-2`} aria-hidden="true">
            <div className={s.shot}>
              <div className={s.shotTop}>
                <span className={s.dots}><i /><i /><i /></span>
                Tax History Report · Dana Whitfield
              </div>
              <div className={s.shotBody}>
                <div className={s.shotHead}>
                  <div>
                    <div className={s.lblD}>Total balance owed</div>
                    <Money value={totals.balance} className={s.shotFig} />
                  </div>
                  <span className="chip chip-amber-d">Collection risk: elevated</span>
                </div>
                <div className={s.kpis}>
                  <div><small>Tax</small><b>{usd(totals.tax)}</b></div>
                  <div><small>Penalties</small><b>{usd(totals.penalties)}</b></div>
                  <div><small>Interest</small><b>{usd(totals.interest)}</b></div>
                </div>
                <div className="stackbar" style={{ marginTop: 14, height: 8 }}>
                  <i style={{ flex: 72, background: "#2152FF" }} />
                  <i style={{ flex: 18, background: "#59C8EA" }} />
                  <i style={{ flex: 10, background: "#8EDCF3" }} />
                </div>
                <div style={{ marginTop: 18 }}>
                  <YearStrip />
                </div>
              </div>
            </div>

            <div className={`glass ${s.fStatus}`}>
              <div className={s.lblD}>Request status</div>
              <div className={`${s.fRow} ${s.done}`}><i><Icon name="check" size={11} /></i>Form 8821 signed<span>Dec 2</span></div>
              <div className={`${s.fRow} ${s.done}`}><i><Icon name="check" size={11} /></i>Request sent to IRS<span>Dec 3</span></div>
              <div className={`${s.fRow} ${s.now}`}><i><b /></i>Transcripts received<span>Today</span></div>
            </div>
            <div className={`glass ${s.fCsed}`}>
              <div className={s.lblD}>Earliest collection deadline</div>
              <div className={s.fCsedDate}>{fmtDate(totals.earliestCsed, "short")}</div>
              <div className={s.fSub}>Tax year 2019 · IRS can collect until then</div>
            </div>
            <div className={`glass ${s.fEa}`}>
              <span className="avatar">{specialist.initials}</span>
              <div>
                <b>Reviewed by an enrolled agent</b>
                <div className={s.fSub}>Licensed to represent taxpayers before the IRS</div>
              </div>
            </div>
          </div>
        </div>
        <div className="horizon-down" />
      </section>

      {/* trust strip straddles the horizon */}
      <div className={`wrap ${s.trustWrap}`}>
        <ul className={s.trust}>
          {TRUST.map((t) => (
            <li key={t.title}>
              <span className={`${s.trustIc} ${t.mint ? s.trustIcMint : ""}`}><Icon name={t.icon} size={18} /></span>
              <div>
                <b>{t.title}</b>
                <p>{t.text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <main>
        {/* ───────── Year band ───────── */}
        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">Your record at a glance</span>
                <h2 className="h1">
                  Ten years. <span className="accent">One line.</span>
                </h2>
              </div>
              <p>
                Your report opens with your filing record as the IRS sees it — every year from 2015 to 2024, colored by status, with the
                balance still owed underneath. Most people see their whole tax picture like this for the first time here.
              </p>
            </div>
            <YearBand />
            <div className={s.stats}>
              <div><b>7 of 10</b><small>Years filed or resolved</small></div>
              <div><b className="num">{usd(totals.balance)}</b><small>Owed across 2018, 2019 and 2021</small></div>
              <div><b>2</b><small>Years with no return on file</small></div>
              <div><b>2030</b><small>Earliest collection deadline</small></div>
            </div>
          </div>
        </section>

        {/* ───────── How it works (mint) ───────── */}
        <section className="section surface-mint">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">How it works</span>
                <h2 className="h1">Three steps, about five minutes</h2>
              </div>
              <p>
                You verify who you are and sign one read-only form. We do the waiting — requesting your transcripts, reading them, and
                writing up what they mean.
              </p>
            </div>
            <ol className={s.steps}>
              <li>
                <div className={s.stepTop}><span>Step 1</span><span>About 1 min</span></div>
                <div className={s.stepNum}>01</div>
                <h3 className="h3">Create a secure account</h3>
                <p>Email and mobile number, confirmed with a one-time code. Two-factor from the very first screen.</p>
                <div className={s.vign}>
                  <div className="small">Enter the 6-digit code sent to (•••) •••-0148</div>
                  <div className={s.otp}>
                    <i>4</i><i>8</i><i>1</i><i className={s.otpOn}>2</i><i /><i />
                  </div>
                </div>
              </li>
              <li>
                <div className={s.stepTop}><span>Step 2</span><span>About 3 min</span></div>
                <div className={s.stepNum}>02</div>
                <h3 className="h3">E-sign IRS Form 8821</h3>
                <p>Authorizes read-only access to your transcripts. Spouse and business versions included when you need them.</p>
                <div className={s.vign}>
                  <div className={s.vignHead}><span className="small">Form 8821 · Line 7 signature</span><span className="chip chip-mint">Verified</span></div>
                  <svg viewBox="0 0 260 60" className={s.sig} aria-hidden="true">
                    <path d="M8 42c14-22 22-30 28-24s-8 26-2 26 14-30 22-30-6 26 2 26 10-16 16-16 2 14 10 14 12-18 20-18-2 16 8 16c12 0 22-14 34-14s8 10 18 10 22-10 40-12 28 2 40 0" fill="none" stroke="#0A1763" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                  <div className={s.sigLine}><span>Dana Whitfield</span><span className="mono">12/02/2026</span></div>
                </div>
              </li>
              <li>
                <div className={s.stepTop}><span>Step 3</span><span>3–5 business days</span></div>
                <div className={s.stepNum}>03</div>
                <h3 className="h3">Get your report</h3>
                <p>We request your transcripts from the IRS, an enrolled agent reviews them, and we text you when it&apos;s ready.</p>
                <div className={s.vign}>
                  <div className={s.tl}>
                    <div><i className={s.tlOk}><Icon name="check" size={11} /></i>Request sent to IRS<span>Dec 3</span></div>
                    <div><i className={s.tlNow}><b /></i>Transcripts received<span>Dec 8</span></div>
                    <div><i className={s.tlNext} />Report ready<span>Dec 10</span></div>
                  </div>
                </div>
              </li>
            </ol>
          </div>
        </section>

        {/* ───────── What's in the report ───────── */}
        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">What&apos;s in your report</span>
                <h2 className="h1">
                  Everything the IRS knows. <span className="accent">Nothing you can&apos;t read.</span>
                </h2>
              </div>
              <p>Every tile below is a real piece of your report — the same numbers a tax professional would pull, organized and explained.</p>
            </div>
            <div className={s.bento}>
              <div className={`tile ${s.b7}`}>
                <div className={s.tileTop}>
                  <span className="tile-label">Total balance owed · incl. penalties &amp; interest</span>
                  <span className="chip chip-amber">Collection notice on file</span>
                </div>
                <Money value={totals.balance} style={{ marginTop: 26 }} />
                <div className="stackbar" style={{ marginTop: 26 }}>
                  <i style={{ flex: 72, background: "var(--blue)" }} />
                  <i style={{ flex: 18, background: "var(--sky)" }} />
                  <i style={{ flex: 10, background: "var(--navy)" }} />
                </div>
                <div className={`legend-row ${s.legendFit}`}>
                  <div><small><i style={{ background: "var(--blue)" }} />Tax</small><b>{usd(totals.tax)}</b></div>
                  <div><small><i style={{ background: "var(--sky)" }} />Penalties</small><b>{usd(totals.penalties)}</b></div>
                  <div><small><i style={{ background: "var(--navy)" }} />Interest</small><b>{usd(totals.interest)}</b></div>
                </div>
              </div>
              <div className={`tile tile-dark ${s.b5}`}>
                <span className="tile-label">Your collection clock</span>
                <h3 className="tile-title" style={{ marginTop: 14 }}>The IRS has a deadline too</h3>
                <p className="tile-text">
                  Each balance has a Collection Statute Expiration Date — usually ten years from assessment. We find yours.
                </p>
                <div className={s.csedRows}>
                  <div><span>Tax year 2019</span><b className="mono">Jul 27, 2030</b></div>
                  <div><span>Tax year 2018</span><b className="mono">Jun 14, 2031</b></div>
                  <div><span>Tax year 2021</span><b className="mono">May 30, 2032</b></div>
                </div>
              </div>
              <div className={`tile ${s.b5}`}>
                <span className="tile-label">In plain English</span>
                <p className={s.quote}>
                  &ldquo;You owe on three years, and <mark>2022 and 2023 have no return on file.</mark> Filing those first is what unlocks a
                  payment plan.&rdquo;
                </p>
                <div className={s.byline}>
                  <span className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>{specialist.initials}</span>
                  {specialist.name}, {specialist.title}
                </div>
              </div>
              <div className={`tile tile-mint ${s.b4}`}>
                <span className="tile-label">Compliance check</span>
                <h3 className="tile-title" style={{ marginTop: 14 }}>Not compliant — yet</h3>
                <p className="tile-text">Two unfiled years keep most relief options closed. Your report shows exactly which forms to file.</p>
              </div>
              <div className={`tile ${s.b3}`}>
                <span className="tile-label">Latest notice</span>
                <div className={s.notice}>{totals.lastNotice.code}</div>
                <p className="tile-text" style={{ marginTop: 4 }}>{totals.lastNotice.title}, sent {fmtDate(totals.lastNotice.date, "short")}</p>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── Resolution + expedited review ───────── */}
        <section className="section surface-canvas">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">If you owe</span>
                <h2 className="h1">
                  A way out, <span className="accent">if you want one</span>
                </h2>
              </div>
              <p>
                Our resolution partner, Legal Tax Defense, checks which IRS programs fit your record. The free report is yours either way —
                there&apos;s no obligation.
              </p>
            </div>
            <div className={s.res}>
              <div className="tile">
                <span className="tile-label">Options we check for you</span>
                <ul className={s.opts}>
                  {resolutionOptions.map((o) => (
                    <li key={o.id}>
                      <span className={s.optIc}><Icon name={o.id === "ia" ? "calendar" : o.id === "fta" ? "scale" : o.id === "oic" ? "doc" : "shield"} size={18} /></span>
                      <div>
                        <b>{o.name}</b>
                        <p>{o.summary}</p>
                      </div>
                      <span className={`chip ${o.tone}`}>{o.eligibility}</span>
                    </li>
                  ))}
                </ul>
                <div className={s.resFoot}>
                  <p className="small">Eligibility shown for the sample report. Yours is calculated from your transcripts.</p>
                  <Link href="/tax-resolution" className="btn btn-secondary btn-sm">How resolution works</Link>
                </div>
              </div>
              <div className={`tile tile-mint ${s.fin}`}>
                <div className={s.tileTop}>
                  <span className="tile-label">{OFFER.expedite.name}</span>
                  <span className="chip chip-amber">Owe $10,000+</span>
                </div>
                <h3 className="tile-title" style={{ marginTop: 18 }}>Already hearing from IRS collections?</h3>
                <p className="tile-text">
                  If you owe $10,000 or more, you may already be in active collection. A tax specialist can start a request for a
                  temporary collections hold and get on a call with you to plan next steps.
                </p>
                <div className={s.finAmt}>
                  {OFFER.expedite.priceLabel}<small>one-time</small>
                </div>
                <ul className={s.finList}>
                  {OFFER.expedite.includes.map((x) => (
                    <li key={x}><Icon name="check" size={16} /> <span>{x}</span></li>
                  ))}
                </ul>
                <div className={s.finCta}>
                  <Link href="/signup" className="btn btn-primary btn-block">
                    Start with the free report <Icon name="arrow" />
                  </Link>
                  <p className="small" style={{ marginTop: 12 }}>You&apos;ll see this option after you sign up. You can skip it and keep the free report.</p>
                  <p className="fine" style={{ marginTop: 10 }}>{OFFER.fine}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── FAQ ───────── */}
        <section className="section">
          <div className={`wrap ${s.faq}`}>
            <div>
              <span className="eyebrow">Questions</span>
              <h2 className="h1">Straight answers</h2>
              <p className="body" style={{ marginTop: 18, maxWidth: 360 }}>
                Still unsure? Call us at {specialist.phone}, Monday–Friday, 8am–8pm ET. A real person answers.
              </p>
              <Link href="/faq" className="btn btn-secondary" style={{ marginTop: 24 }}>
                All questions
              </Link>
            </div>
            <div>
              {FAQ.map((f, i) => (
                <details key={f.q} className="qa" open={i === 0}>
                  <summary>
                    {f.q}
                    <Icon name="plus" />
                  </summary>
                  <div className="qa-body">{f.a}</div>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
