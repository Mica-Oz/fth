import type { Metadata } from "next";
import Link from "next/link";
import PageHero from "@/app/ui/PageHero";
import SiteFooter from "@/app/ui/SiteFooter";
import Icon from "@/app/ui/Icon";
import Money from "@/app/ui/Money";
import { YearBand } from "@/app/ui/YearBand";
import { totals, years, usd, fmtDate, specialist, taxpayer, stages, yearBalance, OFFER } from "@/app/lib/sample";
import s from "./page.module.css";

export const metadata: Metadata = {
  title: "How it works — FreeTaxHistory",
  description: "How the free IRS tax history report works: a secure account, one read-only Form 8821, and a reviewed report in about five business days.",
};

const CAN = [
  "Receive your IRS account, wage and income transcripts",
  "See balances, penalties, interest and notices on file",
  "Cover the tax years listed on the form (2015–2024)",
];
const CANT = [
  "File, amend or change any return",
  "Make or redirect payments, or receive refunds",
  "Talk to the IRS on your behalf or sign anything for you",
];

const csedYears = years.filter((y) => y.csed).sort((a, b) => (a.csed! < b.csed! ? -1 : 1));

export default function HowItWorks() {
  return (
    <>
      <PageHero
        eyebrow="The free tax history report"
        title={
          <>
            One form, a few days, and your <span className="grad-text">whole IRS record</span>
          </>
        }
        lede="You spend about five minutes. We request your official transcripts from the IRS, an enrolled agent reviews them, and you get a report that explains every year in plain English."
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
        {/* ───────── The three steps, in depth ───────── */}
        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">Step by step</span>
                <h2 className="h1">What actually happens</h2>
              </div>
              <p>Two steps are yours and take a few minutes. The third is ours, and most of it is waiting on the IRS.</p>
            </div>

            <ol className={s.steps}>
              {/* Step 1 */}
              <li className={s.step}>
                <div className={s.stepRail}>
                  <div className={s.stepNum}>1</div>
                  <div className={s.stepMeta}>
                    <b>You</b>
                    <span>About 1 minute</span>
                  </div>
                </div>
                <div className={s.stepCopy}>
                  <h3 className="h2">Create a secure account</h3>
                  <p className="body">
                    Sign up with your email and mobile number. We text a one-time code to confirm the phone is yours, and you&apos;ll use
                    that same two-step check every time you sign in. Your report holds your SSN and IRS balances, so a password alone
                    isn&apos;t enough.
                  </p>
                  <ul className={s.ticks}>
                    <li><Icon name="check" /> No credit card, ever</li>
                    <li><Icon name="check" /> Two-factor sign-in from day one</li>
                  </ul>
                </div>
                <div className={s.stepArt} aria-hidden="true">
                  <div className={s.phone}>
                    <div className={s.phoneBar}>Messages</div>
                    <div className={s.bubble}>
                      Your FreeTaxHistory code is <b className="mono">481206</b>. It expires in 10 minutes. We will never ask for this code by phone.
                    </div>
                    <div className={s.otp}>
                      <i>4</i><i>8</i><i>1</i><i className={s.otpOn}>2</i><i /><i />
                    </div>
                    <div className="fine" style={{ textAlign: "center", marginTop: 10 }}>Sent to {taxpayer.phoneMasked}</div>
                  </div>
                </div>
              </li>

              {/* Step 2 */}
              <li className={s.step}>
                <div className={s.stepRail}>
                  <div className={s.stepNum}>2</div>
                  <div className={s.stepMeta}>
                    <b>You</b>
                    <span>About 3 minutes</span>
                  </div>
                </div>
                <div className={s.stepCopy}>
                  <h3 className="h2">E-sign IRS Form 8821</h3>
                  <p className="body">
                    Form 8821 is the IRS&apos;s Tax Information Authorization. It names us as someone allowed to <em>receive</em> your tax
                    information for specific years. It is not a power of attorney. We fill it in from your answers; you review it and sign
                    on screen.
                  </p>
                  <p className="body" style={{ marginTop: 12 }}>
                    You can revoke it whenever you like, and it doesn&apos;t give anyone — including us — authority to act for you.
                  </p>
                </div>
                <div className={s.stepArt}>
                  <div className={s.scope}>
                    <div className={s.scopeHead}>
                      <span className="small">Form 8821 · what it allows</span>
                      <span className="chip chip-mint"><Icon name="eye" /> Read-only</span>
                    </div>
                    <div className={s.scopeCols}>
                      <div>
                        <h4 className={s.scopeH}>We can</h4>
                        <ul>
                          {CAN.map((c) => (
                            <li key={c}><span className={s.yes}><Icon name="check" size={12} /></span>{c}</li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className={s.scopeH}>We can&apos;t</h4>
                        <ul>
                          {CANT.map((c) => (
                            <li key={c}><span className={s.no}><Icon name="close" size={12} /></span>{c}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </li>

              {/* Step 3 */}
              <li className={s.step}>
                <div className={s.stepRail}>
                  <div className={s.stepNum}>3</div>
                  <div className={s.stepMeta}>
                    <b>Us and the IRS</b>
                    <span>3–5 business days</span>
                  </div>
                </div>
                <div className={s.stepCopy}>
                  <h3 className="h2">We request, read and review</h3>
                  <p className="body">
                    We send your signed 8821 to the IRS Central Authorization File, then pull your account and wage &amp; income
                    transcripts once it&apos;s on record. Those transcripts are dense — transaction codes, cycle dates, assessments — so we
                    organize them year by year. Before anything reaches you, an enrolled agent checks the numbers and writes the summary.
                  </p>
                  <div className={s.ea}>
                    <span className="avatar">{specialist.initials}</span>
                    <div>
                      <b>{specialist.name}, {specialist.title}</b>
                      <span className="small">Licensed by the IRS to represent taxpayers. Reviews every report before release.</span>
                    </div>
                  </div>
                </div>
                <div className={s.stepArt}>
                  <div className={s.track}>
                    <div className={s.trackHead}>
                      <span className="small">Request status · {taxpayer.caseId}</span>
                    </div>
                    {stages.map((st, i) => (
                      <div key={st.id} className={s.trackRow}>
                        <i className={i < 2 ? s.tOk : i === 2 ? s.tNow : s.tNext}>
                          {i < 2 ? <Icon name="check" size={11} /> : i === 2 ? <b /> : null}
                        </i>
                        <div>
                          <b>{st.title}</b>
                          <span>{st.detail}</span>
                        </div>
                        <em className="mono">{st.date}</em>
                      </div>
                    ))}
                  </div>
                </div>
              </li>
            </ol>
          </div>
        </section>

        {/* ───────── Timing ───────── */}
        <section className="section-sm surface-canvas">
          <div className="wrap">
            <div className={s.timing}>
              <div>
                <span className="eyebrow">Timing</span>
                <h2 className="h2">What to expect, day by day</h2>
                <p className="body" style={{ marginTop: 14 }}>
                  Most reports are ready three to five business days after you sign. The IRS sets the pace; we text you at each step so
                  you don&apos;t have to check.
                </p>
              </div>
              <ol className={s.days}>
                <li><b>Day 0</b><span>You sign up and e-sign Form 8821</span></li>
                <li><b>Day 1</b><span>Your 8821 is sent to the IRS</span></li>
                <li><b>Days 2–4</b><span>The IRS records it and releases transcripts</span></li>
                <li className={s.dayEnd}><b>Days 3–5</b><span>An enrolled agent reviews; your report is ready</span></li>
              </ol>
            </div>
            <p className={`small ${s.timingNote}`}>
              <Icon name="info" /> Holidays, IRS backlogs or a mismatch between your details and IRS records can add a few days. If
              something needs fixing, we&apos;ll tell you exactly what.
            </p>
          </div>
        </section>

        {/* ───────── What's in your report ───────── */}
        <section className="section">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">What&apos;s in your report</span>
                <h2 className="h1">A walk through the report</h2>
              </div>
              <p>
                Shown with our sample taxpayer, {taxpayer.fullName}. Your report has the same parts, filled in from your own
                transcripts. The record, total balance and compliance status are free; the rest comes with the optional {OFFER.priceLabel}.
              </p>
            </div>

            <div className={s.walk}>
              <article className={`${s.part} ${s.partWide}`}>
                <div className={s.partCopy}>
                  <div className={s.partChips}><span className="chip chip-mint">Free</span></div>
                  <h3 className="h3">Your ten-year record</h3>
                  <p className="body">
                    Every year from 2015 to 2024, colored by what the IRS has: filed, filed with a balance, a substitute return the IRS
                    prepared for you, or nothing at all.
                  </p>
                </div>
                <div className={s.partArt}>
                  <YearBand />
                </div>
              </article>

              <article className={s.part}>
                <div className={s.partCopy}>
                  <div className={s.partChips}><span className="chip chip-mint">Total free</span> <span className="chip chip-neutral">Breakdown with $89</span></div>
                  <h3 className="h3">Balance, broken down</h3>
                  <p className="body">
                    What you owe in total, split into tax, penalties and interest — the split matters, because penalties can sometimes be
                    removed. Interest keeps adding up, about {usd(totals.dailyInterest)} a day in this example.
                  </p>
                </div>
                <div className={`tile ${s.partArt}`}>
                  <span className="tile-label">Total balance owed</span>
                  <Money value={totals.balance} style={{ marginTop: 14 }} />
                  <div className="stackbar" style={{ marginTop: 22 }}>
                    <i style={{ flex: 72, background: "var(--blue)" }} />
                    <i style={{ flex: 18, background: "var(--sky)" }} />
                    <i style={{ flex: 10, background: "var(--navy)" }} />
                  </div>
                  <div className="legend-row">
                    <div><small><i style={{ background: "var(--blue)" }} />Tax</small><b>{usd(totals.tax)}</b></div>
                    <div><small><i style={{ background: "var(--sky)" }} />Penalties</small><b>{usd(totals.penalties)}</b></div>
                    <div><small><i style={{ background: "var(--navy)" }} />Interest</small><b>{usd(totals.interest)}</b></div>
                  </div>
                </div>
              </article>

              <article className={s.part}>
                <div className={s.partCopy}>
                  <div className={s.partChips}><span className="chip chip-neutral">With $89</span></div>
                  <h3 className="h3">Collection deadlines</h3>
                  <p className="body">
                    The IRS generally has ten years from assessment to collect — the Collection Statute Expiration Date, or CSED. We
                    calculate it for every year with a balance.
                  </p>
                </div>
                <div className={`tile ${s.partArt}`} style={{ padding: 0 }}>
                  <div className="table-scroll">
                    <table className="table">
                      <thead>
                        <tr><th>Tax year</th><th>Assessed</th><th>Collection deadline</th><th className="money">Balance</th></tr>
                      </thead>
                      <tbody>
                        {csedYears.map((y) => (
                          <tr key={y.year}>
                            <td style={{ color: "var(--navy)", fontWeight: 600 }}>{y.year}</td>
                            <td className="mono">{fmtDate(y.assessed!, "short")}</td>
                            <td className="mono">{fmtDate(y.csed!, "short")}</td>
                            <td className="money">{usd(yearBalance(y))}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </article>

              <article className={s.part}>
                <div className={s.partCopy}>
                  <div className={s.partChips}><span className="chip chip-neutral">With $89</span></div>
                  <h3 className="h3">Notices on file</h3>
                  <p className="body">
                    The most recent IRS notice and what it means. Some notices are routine; others, like a notice of intent to levy, have a
                    deadline attached.
                  </p>
                </div>
                <div className={`${s.partArt} ${s.twoUp}`}>
                  <div className="tile">
                    <div className={s.noticeTop}>
                      <span className="tile-label">Latest notice</span>
                      <span className="chip chip-amber">Has a deadline</span>
                    </div>
                    <div className={s.noticeCode}>{totals.lastNotice.code}</div>
                    <p className="tile-text">{totals.lastNotice.title}, sent {fmtDate(totals.lastNotice.date, "short")}</p>
                  </div>
                  <div className="tile tile-mint">
                    <span className="tile-label">Compliance check</span>
                    <h4 className="tile-title" style={{ marginTop: 12 }}>{totals.compliance}</h4>
                    <p className="tile-text">
                      {totals.unfiledYears.join(" and ")} have no return on file. Most relief options require every required year to be
                      filed first.
                    </p>
                  </div>
                </div>
              </article>

              <article className={s.part}>
                <div className={s.partCopy}>
                  <div className={s.partChips}><span className="chip chip-mint">Compliance status free</span> <span className="chip chip-neutral">Full summary with $89</span></div>
                  <h3 className="h3">A plain-English summary</h3>
                  <p className="body">
                    A short note from the enrolled agent who reviewed your report: what stands out, what&apos;s urgent, and what usually comes
                    next for someone in your position.
                  </p>
                </div>
                <div className={`tile ${s.partArt}`}>
                  <span className="tile-label">Reviewer&apos;s summary</span>
                  <p className={s.quote}>
                    &ldquo;You owe on 2018, 2019 and 2021, and 2022 and 2023 have no return on file. The CP504 means a levy is possible, so
                    the first step is filing those two years — that&apos;s what opens up a payment plan.&rdquo;
                  </p>
                  <div className={s.byline}>
                    <span className="avatar" style={{ width: 28, height: 28, fontSize: 11 }}>{specialist.initials}</span>
                    {specialist.name}, {specialist.title}
                  </div>
                </div>
              </article>
            </div>

            <div className={s.walkFoot}>
              <Link href="/sample-report" className="btn btn-secondary">
                Open the full sample report <Icon name="arrow" />
              </Link>
            </div>
          </div>
        </section>

        {/* ───────── What's free ───────── */}
        <section className="section surface-canvas">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">What&apos;s free, and what isn&apos;t</span>
                <h2 className="h1">Free to see where you stand</h2>
              </div>
              <p>
                No card is needed for the free report. After you sign up you can add the full detail and a strategy meeting for a one-time{" "}
                {OFFER.priceLabel}, or skip it. Either way, nothing renews.
              </p>
            </div>
            <div className={s.price}>
              <div className={`tile ${s.priceCard}`}>
                <div className={s.priceTop}>
                  <span className="tile-label">Free report</span>
                  <span className="chip chip-mint">No card</span>
                </div>
                <div className={s.priceAmt}>$0</div>
                <ul className={s.priceList}>
                  <li><Icon name="check" size={16} /> <span>Your filing record for 2015–2024: filed, unfiled and substitute returns</span></li>
                  <li><Icon name="check" size={16} /> <span>Your total balance owed to the IRS</span></li>
                  <li><Icon name="check" size={16} /> <span>Your compliance status, and which years keep you out of compliance</span></li>
                  <li><Icon name="check" size={16} /> <span>Status updates by text while the IRS processes your request</span></li>
                </ul>
                <Link href="/signup" className="btn btn-primary btn-block" style={{ marginTop: "auto" }}>
                  Get my free report <Icon name="arrow" />
                </Link>
              </div>
              <div className={`tile tile-mint ${s.priceCard}`}>
                <div className={s.priceTop}>
                  <span className="tile-label">{OFFER.unlock.name}</span>
                  <span className="chip chip-neutral">Optional</span>
                </div>
                <div className={s.priceAmt}>{OFFER.priceLabel}<small>one-time</small></div>
                <ul className={s.priceList}>
                  {OFFER.unlock.includes.map((x) => (
                    <li key={x}><Icon name="check" size={16} /> <span>{x}</span></li>
                  ))}
                  <li>
                    <Icon name="check" size={16} />{" "}
                    <span>If you owe $10,000 or more: a request for a temporary collections hold, started by a tax specialist</span>
                  </li>
                </ul>
                <div style={{ marginTop: "auto" }}>
                  <p className="small">Offered after you sign up. You can decline and keep the free report.</p>
                  <p className="fine" style={{ marginTop: 10 }}>{OFFER.fine}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── Variants ───────── */}
        <section className="section surface-mint">
          <div className="wrap">
            <div className="section-head">
              <div>
                <span className="eyebrow">Individuals, couples and businesses</span>
                <h2 className="h1">One report, shaped to how you file</h2>
              </div>
              <p>You choose your filing type during sign-up. The form and the report adjust; the free report stays free.</p>
            </div>
            <div className={s.variants}>
              <div className={s.variant}>
                <span className={s.vIc}><Icon name="user" size={20} /></span>
                <h3 className="h3">Individual</h3>
                <p className="body">One Form 8821 for your own Social Security number. Covers your personal income tax years 2015–2024.</p>
                <dl className={s.vList}>
                  <div><dt>Signatures</dt><dd>You</dd></div>
                  <div><dt>Covers</dt><dd>Form 1040 years</dd></div>
                </dl>
              </div>
              <div className={s.variant}>
                <span className={s.vIc}><Icon name="users" size={20} /></span>
                <h3 className="h3">Married filing jointly</h3>
                <p className="body">
                  The IRS treats each spouse separately for authorizations, so your spouse signs their own 8821. Joint years show once,
                  with any separate years alongside.
                </p>
                <dl className={s.vList}>
                  <div><dt>Signatures</dt><dd>You and your spouse</dd></div>
                  <div><dt>Covers</dt><dd>Joint and separate years</dd></div>
                </dl>
              </div>
              <div className={s.variant}>
                <span className={s.vIc}><Icon name="building" size={20} /></span>
                <h3 className="h3">Business</h3>
                <p className="body">
                  Own a business with its own EIN? Add it, and an authorized officer signs a business 8821. Payroll and business income
                  tax balances appear in their own section.
                </p>
                <dl className={s.vList}>
                  <div><dt>Signatures</dt><dd>An authorized officer</dd></div>
                  <div><dt>Covers</dt><dd>Business returns and payroll</dd></div>
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── Security summary ───────── */}
        <section className="section">
          <div className={`wrap ${s.sec}`}>
            <div className={`tile tile-dark ${s.secCard}`}>
              <span className="tile-label">Security, briefly</span>
              <h2 className="h2" style={{ marginTop: 14, color: "#fff" }}>Built for your most sensitive numbers</h2>
              <ul className={s.secList}>
                <li><Icon name="lock" /> Encrypted in transit and at rest</li>
                <li><Icon name="eyeOff" /> SSN masked after you enter it</li>
                <li><Icon name="phone" /> Two-factor sign-in on every visit</li>
                <li><Icon name="revoke" /> Revoke the 8821 at any time</li>
              </ul>
              <Link href="/security" className="btn btn-ghost" style={{ marginTop: 28 }}>
                How we protect your data
              </Link>
            </div>
            <div className={s.secSide}>
              <span className="eyebrow">After your report</span>
              <h2 className="h1">The report is yours, whatever you decide</h2>
              <p className="lede" style={{ marginTop: 18 }}>
                Many people just want to know where they stand. If you want help, a strategy meeting with a tax specialist is the first
                step, and Legal Tax Defense quotes any resolution plan separately, before anything starts.
              </p>
              <div className={s.next}>
                <Link href="/tax-resolution">
                  <b>Tax resolution</b>
                  <span>Payment plans, penalty relief and settlements, explained</span>
                  <Icon name="arrow" />
                </Link>
                <Link href="/faq#pricing">
                  <b>Pricing questions</b>
                  <span>What&apos;s free, what the {OFFER.priceLabel} covers, and holds</span>
                  <Icon name="arrow" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
